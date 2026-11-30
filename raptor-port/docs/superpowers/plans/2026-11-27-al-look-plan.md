# [AL-LOOK] — build plan for the new amendment look

Written 27 Nov 26 by a fresh Fable planner, overnight, plan only. **Revised 29 Nov 26 by a fresh Fable helper (chat
221)** against `main` at `96a4a566f` (branch `claude/al-look-221`, level with it): plan and words only, nothing in the
repo changed, built or run. What the revision changed is listed in its report, not here. **Revised again 30 Nov 26
after its round-2 red team (chat 222, a fresh Fable)**: the two reports
(`raptor-port/docs/superpowers/briefs/2026-11-30-al-look-redteam-astra.md` and `…-opus.md`, 13 findings each) are
carried into the sections below, each finding fixed here, rejected with its reason, or turned into a question for him
in 1.8; which is which is in that revision's report. Plan and words only again; the code was read, nothing was run.

Status of this plan: a DRAFT, red-teamed twice, waiting on his answers to round 4 (1.8) and then his look. Not an
approval to build. Section 1 is written for him; sections 2 to 7 are for the builder and the readers. The question
numbers Q1 to Q7 of 1.7 are history: everywhere else the plan now names the ruling that answered each (Q1 → D2970;
Q2 → D2971; this plan's Q3 → D2982, its first line; Q4 → D2974; Q5 → D2975 and D2980; Q6 → D2981, with D2977; Q7 →
D2976). Beware the one clash: the questions page's own "Q3" is D2975, the emptied place, not the "Changed in" line.

## 0. Three things the host must know first

1. **The job's records are on `main` now.** `[AL-LOOK]` and `[AL-MARK-GAPS]` (the backlog's priority lines 173 and
   174), the rulings D2618, D2619, D2735 to D2738 and D2964, design lesson 150, the try-out folder and Fable's study
   all arrived when the readings branch merged. The build branch is cut from `main` and needs nothing brought in. The
   old "132 commits behind" point is gone.
2. **The backlog still holds only the two priority lines.** There is no `### [AL-LOOK]` item body, and
   `file-map.md` has no row for the try-out folder. The line already names this plan; the records step adds the row.
3. **The try-out must still be staged and captured again on the build's base**, and now for a stronger reason. Since
   it was captured the schedule's drawing code changed again (about 150 lines across the week, the board, the publish
   module and the mark stylesheet), and the missing-time rule went live on 27 Nov ([END-TIME-GUARD], pull request
   858): an empty time box now wears a grey or red outline in the real app, drawn by the app's own classes, where the
   try-out used stand-ins of its own. The page's still pictures of pucks also still show the old wide tab. The
   drawing check (section 4) compares against a fresh capture, never the old one.

Nothing on any open branch changes the mark rules or carries a ruling on them that `main` lacks (searched 29 Nov 26:
the ten branches ahead of `main` with work since 25 Nov, the multi-squadron ones included).

## 1. What he will see

All of this applies only to a day that has been published, as today. A draft day shows no amendment mark (owner,
25 Aug 26, unchanged). Phone and desktop are the same unless said.

### 1.1 A changed time, name, area or remark

- The changed words take the amendment's colour. The small "AL1", "AL2" words beside or under them are gone. On the
  Scheduler Board the coloured box round a changed box is gone too. (D2619)
- A thin line sits under the words only where the change is new:
  - the day's **newest published** amendment: a solid line;
  - changes **waiting** to go out: a dotted line;
  - every **older** amendment on that day: colour only, no line. (D2618)
- "Newest" is each day's own. Monday at AL3 and Tuesday at AL1 are judged separately (his fixed rule that each day
  keeps its own AL track, 11 Sep 26).
- On the Scheduler Board the line runs only under the changed words, as on the week: never across a box's whole
  width, never round the box, and the box keeps its own colours (D2977, design lesson 171; this replaces the try-out's
  line across the box). A request filed after publishing and still waiting wears the dotted line under its words
  ("OL") in place of today's dotted box (D2981).
- A jet whose stores changed: the stores chips take the colour (their edge dotted while waiting); the remark's own
  words, which did not change, stay as they are (the try-out he picked, D2619). The red "CX", the "!" flag and the
  "standalone" tag in the same cell keep their own colours. Stores taken off to none: round 4, question 6.
- A place an amendment empties keeps a mark in that amendment's colour (D2975): a deleted remark or a cleared area
  shows a short dotted line while waiting, a short solid line while that amendment is the newest, then the small dot.
  A man taken off a jet's seat or a duty desk leaves the puck's corner mark on the empty place: the hollow number,
  the number, then the dot; on a desk it sits on the empty "+ ADD" box, never a line (D2980). Still his to settle,
  in 1.8: the pages where a desk has no "+ ADD" box, a man taken off a row that still has others on it or off a sim
  seat, a whole row deleted, and any other typed box emptied.
- A wave whose Traffic (its airspace bookings) changed: the word "Traffic" on that wave's button takes the colour and
  the line, as any changed word (D2976). Where that shows beyond Edit Schedule and the board: round 4, question 5.
- Nothing gets extra room. No row moves, grows or wraps because it is marked (the try-out's measured rule: at least
  2px clear under every line, nothing cut off).
- Hovering a changed thing still says "Changed at AL3" or "Edited, goes out as AL4" (unchanged; the study's point 4).
  On Edit Schedule a hover also draws the app's thin cyan "you can type here" line under any words that can be
  typed over; what that does on an older change is round 4, question 7.
- An empty time box that the missing-time rule outlines (grey while drafting, red after a refused press: D2853,
  live) keeps that outline outermost, with the waiting line inside it, as the app already draws it today. View-only
  Sched never shows that outline (D2853), so there the waiting mark of an emptied time stands alone.
- Typing a changed thing back to what was published takes the waiting mark away and shows the published mark it had
  before, if it had one (his D98: a mark means "differs from what was issued").

### 1.2 A changed puck

- The puck keeps its own colours and its edge keeps only its warnings (D92, D93, unchanged).
- Changed in the newest published amendment, or waiting: a small **number** in the puck's top-right corner, in the
  amendment's colour. Solid once out, hollow and dotted while waiting. It says "6", not "AL6". (D2619)
- Changed in an older amendment: a small plain mark in that amendment's colour, **smaller and quieter** than the
  number, never wider or bolder (D2737, design lesson 150): a small dot in that amendment's colour, inside the
  corner (D2974).
- The same three marks sit on the corner of a place a man was taken off (1.1, D2975, D2980).

### 1.3 The "Changed in" line

- Under the day's "Signed" line, one slim line: "CHANGED IN AL1 AL2 AL3 … ", each name in its colour and drawn as its
  marks are: the newest published one underlined solid, a waiting one underlined dotted with the word "waiting",
  older ones colour only. This is the key to the colours. (D2619)
- It appears wherever the Signed line appears: Edit Schedule, View-only Sched and the Scheduler Board (D95, D102 for
  the Signed line; the try-out for the key).
- It lists every amendment that has gone out on the day, up to the version being shown, whether or not anything on
  the day still wears its colour: an amendment that only changed OIL, or only took a row away, is listed too (D2982).
- "waiting" shows whenever the day has any change waiting to go out, even one that marks nothing (an OIL change, a
  request filed after publishing), and only on the working copy: never on the issued face, never in a look back
  (D2982, D2970).
- In a look back at AL3 on a day now at AL6 it lists AL1 to AL3 only, AL3 drawn as the newest (D2970).
- A day with no amendment out and nothing waiting shows no such line.

### 1.4 The seven colours

AL1 lemon, AL2 orange, AL3 mint, AL4 lilac, AL5 green, AL6 azure, AL7 and every later one pink (D2619). AL2 stays
orange though Personal Inputs shares it (D2738). AL5 stays green (D2736). No colour-blind switch, and colour-blind
reading is not a test of this look (D2735).

### 1.5 What does not change

- The day's own version tag ("ORIG", "AL6") at the head of the day, the tag in the Signed line, the plans menu's list
  of versions, "Publish AL7", "Waiting to go out as AL7" at the head of the pending list, the Amendments box and the
  day details panel: these name a version, they are not marks on a changed thing, so they keep the "ALn" words; those
  that wear an amendment's colour today take the new colours. **His ruling** (D2982, its second line: "only the marks
  on changed things lose AL"); the pending list's head, the Amendments box and the day details panel are the same
  kind of label and follow it. One point of it is open: the "Publish AL7" button wears no amendment colour today, so
  whether it takes one is round 4, question 8.
- The ORIG seal (D110, D111), "Not yet signed / Not yet published" (D97), the "OG" tag on a draft day (D172), the
  pending count and list, undo, every bell line, every toast, the CSV and the printed PDF (a plain table that has
  never carried marks).

### 1.6 Earlier rulings this look changes (later wins, D90; told to him, not asked)

| Followed | Set aside, in part | What changes |
|---|---|---|
| D2619, D2737 (26 Nov 26) | D92, D93 (24 Sep 26) | "marked by its ALn tag alone, solid out, hollow waiting": the tag becomes a number or a small plain mark. "Never a ring" stands. |
| D2619 (26 Nov 26) | `[AMEND-SMALL-SEEN]` 4 (28 Sep 26) | "the tag sits on its own line under a time": there is no tag any more. |
| D2619, D2982 (30 Nov 26) | D362 (29 Sep 26) | "AL8 and later share AL7's orange, the tag's number telling them apart": they now share pink, and words carry no number. The "Changed in" line says which amendments changed the day; it cannot say which of two pink words is AL7's and which AL8's. A newest or waiting puck's number says it; an older puck's dot does not. For one word or one older puck, only the hover words on a desktop ("Changed at AL8") and the day's change list say it. He was told the limit (D2982, its third line); told again with the build. |
| D2981, D2977 (30 Nov 26) | D1784 (8 Nov 26), the board half | "its name box outlined dotted on the board": the dotted line under its words instead, the box keeping its colours. |
| D2982 (30 Nov 26), its fourth line | the August rule that View-only Sched's working draft shows no mark on changed words (`ui-contracts.md`, §Amendment marks on screen) | a waiting change's words are coloured and dotted there too, as on Edit Schedule. |
| D2975, D2980 (30 Nov 26) | D91 (24 Sep 26) | "taking a man off a seat leaves no mark on the row": the emptied place keeps a mark (1.1). |
| D2977 (30 Nov 26) | D2619's board line, from the try-out | a line inside a typing box across its width: under the words only. |

### 1.7 Questions for him

Seven cards, in the order they were put (most blocking first), each on one questions page with a picture of the
real app beside it (D853, D2439, D2920). **All seven are answered** (rounds 1 to 3, 29 and 30 Nov 26, recorded just
below); each card is kept as it was put, with its answer marked at its head. Where a card's old recommendation differs
from his answer, the answer is the rule and the card says so. The questions still open are in 1.8.

**His answers, 29 Nov 26:** Q1 A (D2970: a look back lines that version's changes as the newest); Q2 A (D2971:
"newest" from the day's version; a newest AL that left no mark lines nothing). Q3 not answered: he asked instead
whether a removal can show a line where it was taken off, which would change his D91 (removals leave no mark) — put
back to him. Q4–Q7 still open. **Round 2, 30 Nov 26:** Q3 A (D2975: an emptied place — a man taken off, a deleted
remark, a cleared area — keeps a mark, dotted waiting, solid newest, then the older dot; reverses D91's no-mark; an
emptied cockpit seat wears the puck's own corner mark; OPEN: a man taken off a desk — line in its "+ ADD" box, or the
corner mark, the agent's recommendation); Q4 A (D2974: older puck = small dot); Q7 A (D2976: the Traffic word marked,
step 7). Q6 and the four "build unless wrong" lines still open. Then D2977 (his question on Q6's drawing): on the board the
line runs only under the changed words, never a box's whole width — the try-out's board rule (width less 12px) is
replaced; step 3 measures each box's words; Q6 to be redrawn so. **Redrawn 30 Nov 26 (chat 222):** the request's "OL"
box is a button, not a typing box, so the try-out's word line already ran under "OL" alone; chat 221's picture had laid a
second, box-wide line over it, now dropped. Step 3's measured line is for the typing boxes (times, remarks), whose words
the box's own underline cannot reach (never measured: step 3 now probes it first). Design lesson 171 records D2977. The desk question put with both drawn: A, the
corner mark on the empty "+ ADD" box (`img/rm-desk-*-b*`, `stage-removal.mjs` with `DESK=corner`); B, the line inside it.
**Round 3, 30 Nov 26 — "all as recommended", every question now answered:** the desk A (D2980: a man taken off a desk
leaves the puck's corner mark on its empty "+ ADD" box — hollow number, number, then the dot — never a line; answers
D2975's open point; READING, OPEN, not asked: a crowd and a sim seat the same — put to him with the red team's
questions); Q6 A (D2981: a waiting request on the board wears the line under its words, never today's dotted box, its
box keeping its colours); the four lines (D2982: an amendment with nothing to mark still listed on the "Changed in" line;
the day's and Signed line's tags and "Publish ALn" keep their words in the new colours; AL7 on share pink, told apart by
a puck's number and the key; View-only Sched's working copy marks waiting changes as Edit Schedule does).
**Round 4, open (30 Nov 26, from the round-2 red team):** the cases those rulings do not name — 1.8. D2980's open
reading is its card 2.

**Put to him 29 Nov 26 (chat 221, host Opus):** the questions page https://claude.ai/artifact/4esD1EFLDHEbsNeXvF8e8F,
its source, pictures and scripts in `raptor-port/docs/mock/2026-11-29-al-look-questions/` (`stage.mjs` stages the new
week through the app's own controls; `shoot.mjs` pictures today and draws "A" with the try-out's own rules). What the
pictures changed in the cards, by the host: (1) Q2/Q3's case is staged as AL3 taking a man off a duty desk (no mark,
by D91), not a removed wave; (2) Q5's "Today", read from the running app: on Edit Schedule a cleared remark that is
waiting shows a dotted line under the grey "Remarks" hint; once out, View-only Sched shows a lone "AL1" tag with no
words — the card asks about that issued case; (3) Q7's case is staged at Original with the Traffic line waiting as
AL1; (4) the "say if wrong" list on the page carries three lines (version tags keep their words; AL7 and later share
pink; the working draft on View-only Sched shows waiting words dotted); the typed sim crew name and the colours are
told with the build. **Then, on his word, a second fresh Fable read the whole page and its pictures** (version 2 of
the same link): Q1 unchanged; Q2–Q7 and the top and closing lines reworded to its final words (Q3 given its own
example; Q7 "airspace booking" for the Traffic entry, "line" kept for the underline); Q2, Q4, Q6 pictures retaken
(the page's marks moved clear of the app's own tags; Kraken's row shown whole); Q1's bar word drawn in AL3's new
colour. Its cross-card notes: Q3's picture assumes Q2 = A (if Q2 B with Q3 A, which name the key underlines is a
follow-up); Q1's and Q2's pictures use Q4's recommended dot.

**Q1. Looking back at an older version** (was Q3). **ANSWERED A, D2970: the version looked at is the newest on that face.** A scheduler on Edit Schedule or the Scheduler Board looks at
Monday, now at AL6, as it went out at AL3. Members cannot do this: View-only Sched's picker offers only the newest
version as issued, or the working copy. Today that look shows AL1 to AL3's marks with their tags.
*Not settled:* which amendment gets the solid line in that look. D2618 says "the day's newest published AL".
*Recommend:* the version being looked at (AL3) is the newest on that face, so AL3's changes are lined and AL1, AL2 are
colour only; the "Changed in" line lists AL1 to AL3. It then reads exactly as the day did when AL3 was current.
*The other choice:* no line at all in a look back.
*Waits on it:* step 2. The look already swaps in that version's own book of marks and knows which version it is, so
the recommended answer is the natural one to build; the other is one condition more.

**Q2. The newest amendment left no mark** (was Q4, first half). **ANSWERED A, D2971: nothing is lined. (Since D2975 a man taken off does leave a mark; the case still stands for an amendment that only changed OIL or a warning, and for a deleted row until round 4's question 3 is answered.)** AL3 only removed a row (a cancelled wave), or only
changed what the day earns in OIL, or only a warning. No word or puck wears AL3's colour (a removed row leaves no
mark, by D91 and the contract).
*Today:* the day's tag says AL3; no cell says AL3; AL2's changes keep their tags.
*Not settled:* do AL2's changes keep their line?
*Recommend:* no. AL2 is no longer the newest, so its changes are colour only and nothing on the day is lined.
*Waits on it:* step 2. The try-out's own script gets this wrong (it takes "newest" from the marks on screen and
would line AL2); the build must not copy that.

**Q3. Does "Changed in" name an amendment that left no mark?** (was Q4, second half; the recommendation changed.) **ANSWERED yes, D2982 (its first line): listed, dotted while waiting, underlined while the newest. The other choice below is dropped.**
Same day as Q2.
*Recommend:* yes: "Changed in AL1 AL2 AL3", AL3 drawn as the newest. The reader then sees that AL3 changed the day
though nothing wears its colour, and why nothing else is lined. The list comes from the day's versions, the same
source as the line rule.
*The other choice (the first planner's):* list only amendments with a mark showing, the line being a key to colours.
*Waits on it:* step 5 only.

**Q4. An older amendment's mark on a puck: the small dot** (was Q2). **ANSWERED A, D2974: the small dot.** He picked "a plain tab on older ones", then
corrected it: the tab was wider than the newest's number and pulled the eye (D2737). The try-out was redrawn with a
5px dot inside the corner. The page's still pictures still show the old wide tab; there is no record that he has
seen the dot.
*Recommend:* the dot, as the try-out now draws it.
*Waits on it:* the puck step (step 4). The rest can be built.

**Q5. A changed remark or area that is now empty** (narrowed). **ANSWERED by D2975 (the questions page's round-2 "Q3"): the emptied place keeps a mark — dotted while waiting, solid while newest, then the older dot. The recommendation below ("nothing once older") is NOT his answer and is not built. The line below that sets an emptied time aside is also wrong: see 1.8's "say if wrong" line 1.** A scheduler clears a flight remark or an area on a
published day. In the new look a line under no words draws nothing, so the change would be invisible on the row.
*Today, seen in the running app (chat 221; the cleared area not pictured):* a cleared remark that waits shows a dotted
line under Edit Schedule's grey "Remarks" hint; once out, View-only Sched shows a lone "ALn" tag with no words. A
cleared area: from reading the style rules only, a dotted box.
*No longer part of this question:* an emptied time. The missing-time rule (live) outlines it and keeps the dotted
waiting line inside the outline; a day cannot go out with it, so it is never "out".
*Recommend:* a short line of its kind where the words were (dotted waiting, solid if newest, nothing once older).
To be drawn for him first (D1625).
*Waits on it:* part of step 3; the rest of step 3 can be built.

**Q6. A request filed after publishing, on its Unavailable row, on the Scheduler Board.** **ANSWERED A, D2981, as redrawn for D2977: the dotted line under its words ("OL"), the box keeping its own colours, no dotted box. The recommendation below ("the dotted line inside its foot like every other box") is the old wording and is not built.** D1784: on the week its
name is underlined dotted in the amendment's colour; on the board its name box (the coloured type pill) is outlined
dotted. The try-out never drew this row in the new look.
*Recommend:* the week: unchanged (already colour and a dotted line). The board: the pill keeps its own colours and
gets the dotted line inside its foot like every other box, in place of the dotted outline. To be drawn first.
*Waits on it:* one rule in step 3.

**Q7. A wave's Traffic lines changed on a published day** (the Traffic half of [AL-MARK-GAPS]). **ANSWERED A, D2976: the word "Traffic" marked, on Edit Schedule and the Scheduler Board.** Counted and listed
as waiting; no mark on the wave, in the old look or the new.
*Recommend:* the word on the wave's "Traffic" button takes the amendment's colour with the line, since the lines
themselves sit in a window. A new thing on screen, so drawn first (D1625).
*Waits on it:* step 7 only.

**Left the list, and why:**
- *The exact pink and orange* (was Q1). D2619's own record says the seven values are "to be confirmed against his
  pictures when built". The build starts with the recorded values (lemon F8F337, orange FF9548, mint 4FEBC8, lilac
  D9B3FF, green 3DE86B, azure 19AFFE, pink FF7FC4); he confirms them at the build's look; one value is a one-line
  change. Nothing to decide before the build.
- *The outside squadron's typed crew name on a sim* (was half of Q7). A fault the backlog already says to fix with
  this build; it takes the same mark as any other changed name, so there is no design to choose. Shown at the
  build's look.

**Told to him on the questions page, "say if wrong", before the build (D2611), and since ruled:** version tags keep
their words; View-only Sched's working draft shows waiting words dotted in colour; AL7 and every later amendment are
the same pink on words; an amendment with nothing to mark is still listed — all four are D2982. Still told, not
asked: the typed sim crew name is fixed with the build; the colours are confirmed at the build's look.

**Told to him with the build, not asked:** D2735's note that admins and ground crew were not checked for colour
vision; the Legend fold gets no amendment line (the "Changed in" line is the key, D2619); the missing-time outline
beside the marks, as built; the pink limit of 1.6 (which of two pink words is AL7's cannot be read off the page on
a phone); typing a changed thing back shows its earlier published mark again (D98).

### 1.8 Questions for him, round 4 (from the round-2 red team)

Eight cards and three "say if wrong" lines: each a case his rulings do not name that a person would see, found by the
two round-2 readers. None is decided here and none is built until he answers; the recommendation on each is only a
recommendation. They go on the one questions page in his card shape (D2841), each with a picture of the real app, the
place marked, the colour key in the picture (the app's own "Changed in" line, or a copy under a cropped picture).
"To stage" on each card is for the host: the screen, the day and the state the picture needs. The people: Cinch
(instructor pilot), Basher (WSO, scheduler), Kraken (pilot), Warden (instructor pilot); the host checks each role
against the demo week before the page goes out.

**1. A man taken off a desk, seen on a page that has no "+ ADD" box.**
- *When:* Tuesday is published. Cinch (instructor pilot) goes sick; Basher (WSO, scheduler) takes him off the SXO desk
  on Edit Schedule, and it goes out as AL1. That evening Kraken (pilot) opens View-only Sched on his phone to see who
  holds the desk. It happens whenever a desk is emptied after publishing: a few times a month.
- *What each screen shows:* Edit Schedule and the Scheduler Board: a lemon "1" on the corner of the desk's empty
  "+ ADD" box (your D2980). View-only Sched, and Edit Schedule or the board when a scheduler looks back at AL1 with
  the eye: those pages have no "+ ADD" box, so today the desk's place is simply blank.
- *To decide:* on the pages with no "+ ADD" box, does the emptied desk still show the mark?
- *A:* yes: a small empty place where Cinch (instructor pilot) was, wearing the same corner mark; no row grows.
- *B:* no mark there; only the "Changed in" line says AL1 changed the day.
- *Recommend A:* your D2975 says the mark shows "on every surface that shows the day", and the members reading
  View-only Sched are the ones who most need to see that a man came off.
- *To stage:* View-only Sched on a phone (402) as Kraken (pilot), Tuesday at AL1, the SXO desk emptied, drawn A and B;
  the same desk on the Scheduler Board in a look back at AL1 while Tuesday is at AL2, drawn A. Beside them, for
  comparison, an emptied jet seat on the board in the same look back (it reads "— RCP empty —" today; A puts the
  corner mark on that place too).

**2. A man taken off a row that still has other people on it, or off a simulator seat.**
- *When:* Wednesday is published with three named people on the Common Programme's "SAFETY BRIEF". Warden (instructor
  pilot) is pulled for a sortie, so Basher (WSO, scheduler) takes him off the row and it goes out as AL1; the same
  day Basher (WSO, scheduler) takes Kraken (pilot) off the back seat of an AMT simulator slot.
- *What each screen shows today:* the two people left on "SAFETY BRIEF" close up, so nothing shows where Warden
  (instructor pilot) stood; the simulator seat reads empty ("+" on the board for a scheduler, blank for a member).
- *To decide:* does each of these leave the same corner mark a desk does?
- *A:* yes: a small empty place where the man stood (on the row, after the people still on it), wearing the hollow
  number, the number, then the dot.
- *B:* no mark; the day's change list and the "Changed in" line carry it.
- *Recommend A:* it is the same act as taking a man off a desk or a jet's seat, which you ruled leaves the mark
  (D2975, D2980); a different answer here would make the same change read two ways.
- *To stage:* Edit Schedule (desktop) and View-only Sched (phone), Wednesday at AL1 newest: the "SAFETY BRIEF" row with
  two people left, drawn A and B; the AMT simulator row with its back seat emptied, on the week and on the Scheduler
  Board, drawn A and B; one picture of each with the change still waiting (hollow "1").
- *Not part of this card:* the people an "ALL AVAIL" or "ALL" puck stands for. A man who stops being free for one is
  already ruled: he stays crossed out in its window with the tag until the amendment goes out, and the puck wears
  the tag (D2429, D2430; its own job, [ALL-AVAIL-WINDOW-FLAGS], drawn for you before it is built).

**3. A whole row deleted.**
- *When:* Wednesday is published with a 14:00 "GYM" row on the Ground Programme. The gym is closed, so Basher (WSO,
  scheduler) deletes the row and it goes out as AL2.
- *What each screen shows today:* the row is gone and nothing marks where it was. In the new look the "Changed in"
  line reads "AL1 AL2", AL2 underlined; if the deleted row was all AL2 did, nothing else on the day is lined (D2971).
- *To decide:* does a deleted row leave a mark where it was?
- *A:* no mark; the "Changed in" line and the day's change list say AL2 changed the day.
- *B:* a thin line in AL2's colour between the rows where "GYM" stood, until a later amendment goes out.
- *Recommend A:* nothing is left on the page to carry a mark, and a line between two rows would look like a rule
  dividing the section; your D2975 names a man, a remark and an area, each of which leaves its place behind.
- *To stage:* View-only Sched (phone) and Edit Schedule (desktop), Wednesday's Ground Programme at AL2 with the "GYM"
  row gone, the "Changed in" line in the same picture; drawn A and B.

**4. A request filed after publishing, once its amendment has gone out.**
- *When:* Thursday is published. Kraken (pilot) files overseas leave for it; Basher (WSO, scheduler) accepts it and it
  goes out with AL3. Then anyone opens Thursday.
- *What each screen shows:* while it waits, his "OL" under Unavailable wears the dotted line (D2981). Once AL3 is
  out, by your 8 Nov rule (D1784, "until the day's next amendment goes out") the mark is gone: every other AL3 change
  on the day is in AL3's colour and underlined, and Kraken's (pilot) Unavailable row shows nothing.
- *To decide:* once AL3 is out, does his Unavailable row read as an AL3 change?
- *A:* yes: its words in AL3's colour, underlined while AL3 is the newest, colour only after, as any change.
- *B:* no: bare once out, as today.
- *Recommend A:* a member reading Thursday at AL3 would otherwise not see that the leave is new, when every other
  AL3 change is marked. It changes your D1784.
- *To stage:* Thursday on View-only Sched (phone) and the Scheduler Board (desktop), Kraken's (pilot) "OL" under
  Unavailable: waiting (dotted), then AL3 out, drawn A and B, with one other AL3 change in the same picture.

**5. A changed Traffic, on View-only Sched and in a look back on the board.**
- *When:* Monday is published. Air traffic moves wave 2's airspace booking, so Basher (WSO, scheduler) edits wave 2's
  Traffic and it goes out as AL1. Kraken (pilot) then reads Monday on View-only Sched; later a scheduler looks back at
  AL1 on the Scheduler Board.
- *What each screen shows:* Edit Schedule and the Scheduler Board: the word "Traffic" on wave 2's button in AL1's
  colour, underlined (your D2976). View-only Sched also shows that button, to read the bookings; your answer named
  only the two editing pages. The board in a look back shows no "Traffic" button at all today.
- *To decide:* does the Traffic mark show on every page that shows the day?
- *A:* yes: View-only Sched's "Traffic" word is marked too; in a look back the board shows the word "Traffic" on that
  wave, marked, not a button.
- *B:* only on Edit Schedule and the working Scheduler Board, as named.
- *Recommend A:* the bookings are part of the published day, and every other changed word is marked on View-only
  Sched.
- *To stage:* Monday at AL1: View-only Sched (phone) as Kraken (pilot), wave 2's head, drawn A and B; the Scheduler
  Board (desktop) looking back at AL1 while Monday is at AL2, wave 2's head, today (no button) and drawn A.

**6. A jet's stores taken off to none, the remark staying.**
- *When:* Monday is published with a targeting pod ("TPOD") on Warden's (instructor pilot) jet and the remark "CHECK
  FUEL". The pod goes unserviceable; Basher (WSO, scheduler) takes it off and it goes out as AL1.
- *What each screen shows:* the stores chips are gone and the remark, which did not change, stays plain. Nothing in
  the cell says the pod came off. (Had the remark been deleted too, the short line of your D2975 would show.)
- *To decide:* does the place the stores were keep a mark when the last one is taken off?
- *A:* yes: the same short mark an emptied remark gets, where the chips were: dotted waiting, solid newest, then
  the dot.
- *B:* no mark.
- *Recommend A:* a pod coming off a jet matters to the crew, and it is a place an amendment emptied, as in D2975.
- *To stage:* Monday at AL1, Warden's (instructor pilot) jet row, the remark cell cropped, on View-only Sched (phone)
  and the Scheduler Board (desktop): before (TPOD chip and "CHECK FUEL"), then waiting, newest and older, drawn A;
  newest drawn B.

**7. The hover line on an older change (Edit Schedule, desktop).**
- *When:* Monday is at AL6. Basher (WSO, scheduler) moves the mouse across a take-off time that was last changed in
  AL2, on his way to another box. It happens constantly while editing on a desktop; never on a phone.
- *What the screen shows:* the time is orange with no line, which means "changed, but not in the newest amendment".
  Under the mouse the app draws its usual thin cyan line under any words that can be typed over. For that moment
  the old change has a line under it, and cyan sits close to AL6's azure.
- *To decide:* does that hover line stay as it is on changed words?
- *A:* leave it: it shows only under the mouse, on changed and unchanged words alike.
- *B:* on words that wear an amendment's colour, the hover shows a faint tint behind the words and no line.
- *Recommend A:* it follows the mouse on every box, so it reads as "you can type here"; B makes changed words answer
  the mouse differently from the rest. The picture is there for you to judge whether it misleads.
- *To stage:* Edit Schedule (desktop, the browser started at 125%), Monday at AL6: an AL2 time (colour only), an AL6
  time (solid azure line) and an unchanged time, each at rest and under the mouse, side by side; drawn A and B.

**8. The "Publish AL7" button's colour.**
- *When:* Monday is at AL6 with changes waiting; Basher (WSO, scheduler) is about to press "Publish AL7".
- *What the screen shows:* you agreed the button keeps its words "and takes the new colours" (D2982). The page told
  you that wrongly: today the button wears no amendment colour at all; it is an ordinary button, and the day's tag
  beside it carries the colour.
- *To decide:* does the "Publish AL7" button take AL7's colour?
- *A:* no: it stays the ordinary button it is today, words kept.
- *B:* yes: its words or its edge in AL7's pink, a new look for that button.
- *Recommend A:* the tag beside it already shows the colour, and colour on a button reads as "press me" before it
  reads as "AL7".
- *To stage:* Edit Schedule's Monday head (desktop and phone), the Scheduler Board's strip and the Amendments box,
  each with "Publish AL7" as today (A) and drawn B.

**Three I plan to build: say they are fine, or name the wrong one.** Each is the agent's reading, open, and not built
until he says.
1. Any other typed box an amendment empties (a time on a row with nobody on it, a callsign, a label) keeps the same
   mark as a deleted remark. D2975 names a remark and an area. (A time on a row with people cannot go out empty; a
   blank row's two times can, and the missing-time outline does not cover it.)
2. On the Scheduler Board in OIL mode, the names and pucks that show no amendment mark today still show none; the
   "Changed in" line stays, since it lists the day's amendments, not the marks.
3. Where an emptied remark's box on the Scheduler Board shows its grey "Remarks" hint, the short mark sits under
   where the words began, the hint staying grey.

**Shown with the round, nothing to decide:** an emptied area in its three states (not yet drawn; the emptied remark
and seat are, `img/rm-rmk-*`, `img/rm-seat-*`).

**Put to him 30 Nov 26 (chat 223, host Opus): the same questions page, version 6, numbered 4.1 to 4.11** (cards 1 to 8
→ 4.1 to 4.8; the three "say if wrong" lines → 4.9 to 4.11; the round-3 cards, all answered, left the page). Staged by
`stage-r4.mjs` (a fresh week through the app's own controls: the stores chips, the board's row delete, sign-off and
publish) and pictured by `shoot-r4.mjs`, both in the questions folder. What the staging changed in the cards:
(1) **card 6's "today" was wrong:** taking a jet's last stores off marks today — the whole remark box is outlined with
its "ALn" tag (board and View-only); the card says so, and that in the new look (no boxes, no chip left) nothing would
show; (2) Kraken has no sign-in in the demo, so Hex (ops wingman) reads View-only Sched, and Cutter (ops wingman) files
card 4's request (Kraken's dental appointment that Thursday drew the red clash box on his name); (3) card 2 uses
Wednesday's EP-4 simulator crew (Ryder off, Havoc and Scribe stay) and IAT-3's back seat (Quill off) — the demo week
has no Common Programme row with several people; on the Scheduler Board each emptied place is already a dashed "+" box,
so A puts the corner mark on it, as on a desk's "+ ADD" box (D2980); (4) card 3's row is Wednesday's NAV-SYS TRIAL PREP,
cards 3 to 6 are AL1 cases, and card 7 is Friday at AL6 (SDO start changed in AL2, SXO start in AL6); (5) the app's
hover is a faint cyan shading plus a 1px cyan line at the box's foot (`12-schedule-editing.css`), so card 7's B keeps
the shading and drops the line; (6) 4.10 pictured: the board's OIL view today still draws a changed time's mark (its
outline), so the line says that time stays marked there in the new look. Every role word is the app's own (puck titles).
**A fresh Fable read the page's words and every picture before it went out (D2441):** 30 findings, all applied
(`raptor-port/docs/superpowers/briefs/2026-11-30-al-look-r4-words-fable.md`) — among them 4.2's "today" was untrue for the
board (it leaves an unmarked dashed "+" box), 4.10 now says plainly that names and badges get no mark in the OIL view,
4.4's reason for changing D1784 reworded, 4.6's View-only pictures recropped to Trident's jet alone, 4.2's waiting
picture on Edit Schedule dropped (the drawn box sat over the row's own dash). Published as version 6, 30 Nov 26.

**His answers, 30 Nov 26: "all as recommended"** — every card's A and all three lines, recorded on the scheduler page:
4.1 → D3010 (a man off a desk: the corner mark on every page, a small empty place where there is no "+ ADD" box);
4.2 → D3011 (off a sim seat or a row that keeps others: the same corner mark, on the board on its dashed "+" box;
answers D2980's reading); 4.3 → D3012 (a deleted row: no mark); 4.4 → D3013 (a late request, once out: marked as any
change of its amendment; narrows D1784 — the build updates the code comments naming D1784 in the week's and the board's
drawing code, and the tests that pin a bare row once out); 4.5 → D3014 (Traffic marked on every page; a look back shows
the word, not a button); 4.6 → D3015 (stores all off: the short mark where they were); 4.7 → D3016 (the mouse's
shading and line stay); 4.8 → D3017 ("Publish ALn" no amendment colour; narrows D2982 and answers its reading);
4.9 → D3018 (any other emptied typed box: a deleted remark's short mark); 4.10 → D3019 (the OIL view marks what it marks
today, names and badges unmarked there); 4.11 → D3020 (an emptied remark's board box keeps its grey hint). **Every
question of this plan is now answered; the plan is ready for the build (D2964).** Sections 2 to 7 still carry the
cards' "to decide" wording where they name a step that waited on round 4: the builder reads each against these answers.

**Dropped from the readers' question lists, and why:** which amendment the key underlines in a look back (D2970);
whether the key lists an amendment with no mark (D2982); the older state of an emptied place (D2975: the dot); a
waiting request's box on the board (D2981); the people behind an ALL AVAIL puck (D2429, D2430, card 2's note).

## 2. The roll-call: every place the app draws an amendment mark, tag or version label

Found by searching `main` for `data-alc`, `data-aln`, `data-alp`, `--alc`, `alColor`, `verchip`, `verLabel`,
`alAttr(` and `unavPendAtt`. Re-checked 29 Nov 26: `alAttr(` is called 28 times in code (the week's `html.ts` 8, the
board's `board.ts` 12 and `board-html.ts` 8); `histbubble.ts` and `peek.ts` only name it in comments. "New look" =
colour, the line by D2618, no words. **Re-read 30 Nov 26 against both round-2 reports and the code:** rows 4, 5, 9,
11, 13, 14, 15, 24, 26 and 39 were wrong or thin and are rewritten; rows 18a, 24a, 24b, 26a to 26g and 39a are new.
A verdict that waits on him names its card in 1.8 and is not built until he answers.

### 2.1 Marks on changed things

| # | Place | Drawn by | Today | Verdict for the new look |
|---|---|---|---|---|
| 1 | Edit Schedule: every typed text (programme name, times, labels, block labels, wave labels, callsign, mission, R/B/TO/LD, duty and sim times, ground rows, remarks, notes) | `ted()` → `alAttr` (`html.ts`) | out: underline + trailing "ALn" (under a time); waiting: dotted underline | HAS IT: new look |
| 2 | Edit Schedule: area, area time, in-time line, remark cell (stores) | `.areacell .timecell .intimes .rmkcell` + `alAttr` | coloured box + "ALn" | HAS IT: new look; stores chips coloured instead of the cell |
| 3 | Edit Schedule: pucks in flying, sim, duty, programme and ground seats | `slotCell`, `.seat` + `alAttr` | "ALn" tag, solid / hollow | HAS IT: number or small mark |
| 4 | The week (Edit Schedule and View-only Sched): an emptied cockpit seat | `slotCell` (`html.ts` 610 to 611): the empty seat is drawn with its mark on both the editable and the read-only week | "ALn" badge on the empty place once issued; nothing while waiting (D91's reading) | HAS IT, and since D2975 in all three states: hollow number waiting, number while newest, then the dot. MISSING from the try-out: add to the drawing check. The waiting state is new on this place: step 3a |
| 5 | Edit Schedule: Unavailable row's name (a request waiting) | `unavPendAtt` (`html.ts` 2296, 2427) | dotted underline, colour | HAS IT while waiting. Once out: nothing today (D1784: "until the day's next amendment goes out"; the request's waiting mark comes from `unavPendAtt`, never from the book of published marks). Whether it then reads as that amendment's change is his: 1.8 card 4. Until he answers, as today |
| 6 | Edit Schedule: block notes / scheduler notes | `alAttr` on the note (`html.ts` 856) | underline + "ALn" | HAS IT: new look |
| 7 | View-only Sched, issued face | same builders inside the snapshot swap | published marks only | HAS IT: published marks, newest lined; MUST NOT show waiting marks, because the issued face is the document as it went out |
| 8 | View-only Sched, working-draft face (the day head's picker) | same builders | waiting: a hollow tag on a puck, a neutral dashed box on an area / remark cell, **no mark on changed words** | HAS IT: waiting marks dotted in the amendment's colour, number hollow, as the try-out he picked drew this screen. A change on this face, ruled: D2982 (its fourth line) |
| 9 | A look at an older version (the eye in Edit Schedule's plans menu; the board's preview strip). Schedulers only: View-only Sched's picker offers no older version | `withDaySnap` swap: installs that version's own marks, empties the waiting ones, and names the version | that version's marks | HAS IT: the version looked at is the newest on that face (D2970): its changes lined, earlier ones colour only, no waiting mark. TRAP: the board's sign strip is built **outside** the swap (`board.ts` 449 to 453) and names the looked-at version itself; anything new drawn there (the key, row 30) must take that version as an argument, never read the live day |
| 10 | A look at a parked plan (an alternate draft) | `withDaySnap` on a plan: the plan's snapshot carries an **empty** book of marks, and the waiting ones are emptied | no mark at all | MUST NOT, because a plan is a working alternative, not a document; a test holds "no mark of either kind" |
| 11 | Scheduler Board: every box (callsign, mission, rally, times, remarks, notes, day notes, programme and duty times) | `boxHTML` + `alAttr` (`board.ts`, `board-html.ts`) | coloured outline, solid / dotted | HAS IT: colour + a line under the changed words only, never across the box, no outline, the box keeping its own colours (D2977, lesson 171). Times are `<input>`, everything else a wrapping `<textarea>` (`boxHTML`, `board-html.ts` 396 to 399): how the line follows the words is step 3's first task |
| 12 | Scheduler Board: area, area time, in-time line, remark cell | as 2 | box + "ALn" | HAS IT: as 2 |
| 13 | Scheduler Board: pucks | `sbSlot`, `sbSeat` + `alAttr` (`board-html.ts` 925) | "ALn" tag | HAS IT: as 3 |
| 13a | Scheduler Board: an emptied cockpit seat or sim seat | `sbSlot` (`board-html.ts` 926 to 927) and the sim's `seatCell` / `xSlot` (558 to 565): the empty place emits **no** mark attribute; in a look or read-only it draws "— FCP empty —" (cockpit) or nothing (sim) | nothing, in any state (the earlier revision's "HAS IT" was wrong) | MISSING: the cockpit seat gets the corner mark in its three states (D2975): step 3a. The read-only "— FCP empty —" place: with 1.8 card 1. The sim seat: 1.8 card 2 |
| 14 | Scheduler Board: Unavailable row's type pill | `unavPendAtt` (`board-html.ts` 742) | dotted outline (D1784) | HAS IT: the dotted line under its words, never the dotted box; the pill keeps its own text and background colours (D2981). The pill is a button, so the line is its words' own underline. The try-out's generic rule recolours the pill's text: it must NOT be ported for this pill. Once out: as row 5 |
| 15 | Scheduler Board in OIL mode | `!oilModeOn(di)` guard on the Unavailable mark; and the mode's own drawers replace the name and seat builders before any mark is asked for: `sbName` → `oilItemCellHTML` (`board-html.ts` 329), `sbSlot` → `oilSeatHTML` (907), and the different path that draws an ALL / ALL AVAIL placeholder | no Unavailable waiting mark; no mark on a renamed item or a replaced puck either | MUST NOT gain marks, because OIL mode hides them today and this job changes no rule: no number, dot or line on those drawers. Tested entering and leaving the mode (marks return). The "Changed in" line stays in the mode (it lists versions, not marks): a reading, 1.8 "say if wrong" line 2 |
| 16 | A puck that also wears the OIL count chip | `.seat:has(> .oilcount)…::after` (`20-changes-quals.css` 152) | the tag moves to the other corner | HAS IT: the number and the small mark must move the same way |
| 17 | A puck being dragged (the lifted copy) | `11-drag.css` 105, veil note on `.seat[data-alc]::after` | the tag must not swallow the veil | HAS IT: re-check with the new mark |
| 18a | Edit Schedule: the hover cue on words that can be typed over | `.txed:hover` (`12-schedule-editing.css` 10): a 1px cyan foot line | a cyan line under the mouse, on changed and unchanged words | his to settle on changed words: 1.8 card 7. Until he answers, as today; pictured in the walk on an older, a newest and a waiting mark |
| 18 | History's hover bubble and "help" cursor on a marked thing | `histbubble.ts`, `.hist-on [data-alc]` (`10-board-history.css` 466) | title words, cursor | HAS IT: unchanged; the hover words keep "AL" (not a mark) |
| 19 | The flash when a change lands on a published day | `interactions.ts` 260, `alColor(nextSeq)` | a ring in the next AL's colour | HAS IT: takes the new colour by itself |
| 20 | Next week's peek day beside the week | `peek.ts` (calls no mark builder) | deliberately no marks (this week's keys would paint it) | MUST NOT, because the peek is another week's day and its marks would be this week's |
| 21 | A draft day, any surface | `alAttr` returns nothing | none | MUST NOT, because nothing has been issued (owner, 25 Aug 26) |
| 22 | The "OG" tag (a change new to you, draft day) | `data-og` | hollow "OG" | MUST NOT change, because it is not an amendment mark (D172) |
| 23 | ALL AVAIL / ALL window: a crowd changed on a published day | not built ([ALL-AVAIL-WINDOW-FLAGS], D2333, narrowed by D2429, D2430: every change tags the puck; a man who left stays crossed out with the tag) | nothing | MISSING, and stays so here: its own job; its drawing must use this puck mark. Confirmed in the code 30 Nov 26: a change in who such a puck stands for is filed under **no cell key**: it is the one "what this day earns" change, worked out from the day's OIL evidence against the issued copy (`pendlist.ts` `crowdChange`), so nothing on the row can wear a mark for the man who left. Not this job's question (1.8 card 2's note) |
| 24 | A wave's changed Traffic lines | `Modals.tsx` 118 files the change under the wave's traffic key; the "Traffic" button (`html.ts` 1948, `board.ts` 192) reads no mark | nothing | MISSING: [AL-MARK-GAPS]. Edit Schedule's button and the working board's button: the word "Traffic" takes the colour and line (D2976); the change is filed under `tr:<day>.<wave>` (`Modals.tsx` 118), so the button asks `alAttr` for that key. Step 7 |
| 24a | The same button on View-only Sched | `html.ts` 1948: drawn with no "editable" condition, so it shows on View-only Sched too | nothing | his: 1.8 card 5 (D2976 names Edit Schedule and the Scheduler Board). Until he answers the mark is NOT emitted there: the builder gates it, since the same line of code draws both pages |
| 24b | The board in a look back, or read-only | `board.ts` 192 hides the button when `mvRO` | no button, so no place for a mark | his: 1.8 card 5. Until he answers, nothing |
| 25 | The outside squadron's typed sim crew name | the week: `html.ts` 2148 (a sim row with no pucks draws its typed name as plain text); the board: `board-html.ts` 568. Neither asks for a mark. The same plain-text shape draws a Ground Programme row's typed name (`html.ts` 2472, `board-html.ts` 608): builder to check whether that one is unmarked too | nothing | MISSING: [AL-MARK-GAPS]; fixed in step 7 with the ordinary mark for a name. The key the change is filed under was not found by reading; the builder reads it off the pending list |
| 26 | A man taken off a duty desk, on Edit Schedule and the working board | the week: `lSeat` (`html.ts` 677) returns nothing for an empty seat, so no element carries the mark; the "+ ADD" box is `lCell`'s strip (`ADDZ`, 779 to 783), drawn only when editable and transparent at rest on the week (`04-pucks-sections.css` 300 to 305). The board's people cells reuse the same strip | nothing (D91) | MISSING: the corner mark on the desk's empty "+ ADD" box, hollow number, number, then the dot, never a line (D2975, D2980). Markup, not only styles: step 3a |
| 26a | The same desk on View-only Sched, in a look back, on a read-only board | no "+ ADD" strip is drawn there | nothing | his: 1.8 card 1. Until he answers, nothing |
| 26b | A man taken off a row that keeps other people (Common Programme, a desk with two men, Ground extras) | `slots.ts` 215 to 222 holds his place's key (the others keep theirs; trailing blanks are trimmed) but `lSeat` draws nothing, so the others close up on screen | nothing | his: 1.8 card 2 (D2980's open reading). Until he answers, nothing; walk scenario 20 waits on it |
| 26c | A man taken off a sim seat or a sim's extra place | the week: `lSeat`, nothing; the board: an editable "+" slot with no mark, nothing read-only (`board-html.ts` 558 to 565) | nothing | his: 1.8 card 2 |
| 26d | A deleted remark; a cleared area | the week's read-only remark with no words is drawn with **no** marked element (`html.ts` 835: `rmk rk-e`); the editable one keeps its `ted`; the board's is a `<textarea>` showing only its grey hint; an area cell keeps its cell | waiting: a dotted line under the grey hint on Edit Schedule; once out on View-only Sched a lone "ALn" tag | MISSING: a short mark where the words were, dotted waiting, solid newest, then the dot, on every surface (D2975). The read-only week needs a marked element it does not draw today: step 3a |
| 26e | Stores taken off to none, the remark staying | `storesView` (`html.ts` 1037) returns nothing with no store on, so no chip is left to colour; the cell's own outline goes with step 3 | the remark cell's box and "ALn" | his: 1.8 card 6. Until he answers the change is unmarked on the row — a known gap the builder must not close by reading D2975 wider |
| 26f | Any other typed box emptied (a time on a blank row with nobody on it, a callsign, a label) | `ted` keeps its element when editable; a read-only face may draw none | waiting: a dotted line under nothing | a reading, open: 1.8 "say if wrong" line 1. The missing-time rule does not cover a blank row with nobody on it (`timegaps.ts` head), so such a time does go out empty; and View-only Sched never draws the outline (D2853) |
| 26g | A whole row deleted | nothing left on the page | none | his: 1.8 card 3. Until he answers, none, as today |
| 27 | An empty time box the missing-time rule outlines ([END-TIME-GUARD], live) | `timegap-paint.ts` puts the classes on; `04-pucks-sections.css` 568 to 577 | grey or red outline; on the week a waiting change keeps its dotted line inside it; on the board the dotted amendment box sits with it | HAS IT: outline outermost and unchanged; the waiting line inside it in the amendment's colour; on the board the line under the box's words (an empty box has none: row 26f). MUST NOT touch the outline's own rules. On View-only Sched's working draft there is no outline, so a waiting emptied time there rests on row 26f alone |

### 2.2 The key and the version labels

| # | Place | Drawn by | Today | Verdict |
|---|---|---|---|---|
| 28 | "Changed in" line, Edit Schedule | new, after `signedLineHTML` (`html.ts` 368, called at 1859) | absent | MISSING: build it. Lists the day's versions up to the one on screen, plus "waiting" on the working copy when the day has any change to go out (D2982, D2970; step 5's contract) |
| 29 | "Changed in" line, View-only Sched | new | absent | MISSING: build it. Issued face: published versions only, never "waiting". Working-draft face: as Edit Schedule |
| 30 | "Changed in" line, Scheduler Board | new, in the board's sign strip (`board.ts` 453) and its preview strip | absent | MISSING: build it. The strip is built outside the snapshot swap: the key is handed the version on screen as `signedLineHTML` is, and in a look lists only up to that version, with no "waiting" (D2970) |
| 31 | Day's version tag (day head on the week, the board's strip) | `verTagHTML` / `verChipHTML` (`html.ts` 336, 354; `03-week.css` 405) | "AL6" on its colour | HAS IT: words stay (1.5), new colour; dark letters must still read on all seven |
| 32 | Signed line's tag | `signedLineHTML` | same chip | HAS IT: as 31 |
| 33 | Version picker ("AL6 — as issued", `html.ts` 429), plans menu's version list (`board.ts` 1929) | plain words | plain words | MUST NOT change, because they are words, not colour |
| 34 | Preview bar and the dashed edge round a day being looked at | `.dprev-bar`, `.day.preview` (`html.ts` 1818, `SchedBoard.tsx` 506, `03-week.css` 520 to 524) | that AL's colour | HAS IT: new colour by itself |
| 35 | Pending list's head "Waiting to go out as [AL7]" | `pendlist.ts` 678 | chip in next colour | HAS IT: new colour; words stay |
| 36 | Changes window's "To go out" tab and published head | `.cw-out .pl-head .verchip` | chip | HAS IT: as 35 |
| 37 | Amendments box (desktop only) tags | `ALPanel.tsx` 74 `.al-tag` (`08-windows-tools.css` 474) | "AL2 Mon · 3 items" outlined in colour | HAS IT: new colour; words stay. Check the generic text rule does not also underline it |
| 38 | Day details panel (the ⓘ) list of amendments | `.dip-al` (`html.ts` 2631) | "AL2 3 items" in colour | HAS IT: as 37 |
| 39 | Unpublish titles, toasts ("Published AL2 · 3 items"), the refusal "… AL1 was not published." (D2863), bell and history lines | plain words | words | MUST NOT change, because they are sentences naming a version |
| 39a | The "Publish AL7" buttons: the day head (`html.ts` 1742, class `dalpub`), the board's strip (the same builder), the Amendments box (`ALPanel.tsx` 60, `abtn primary`) | ordinary buttons | words, no amendment colour | words stay (D2982). Colour: his, 1.8 card 8 — D2982's line said the button "takes the new colours", but it wears none today. Until he answers, as today; step 6 checks its words and its disabled state are untouched at AL1, AL6 and AL7+ |
| 40 | CSV export, printed PDF | `export.ts`, `printpdf.ts` ("Published — AL2") | a text table, no marks | MUST NOT, because the print is built from rows and has never carried marks (the study's "print keeps the small words" does not apply: there are none) |
| 41 | The Legend fold; the Logic and Help pages | `legendHTML` | no amendment line | MUST NOT, because the "Changed in" line is the key (D2619); adding one is not asked |
| 42 | Insights, OIL tracker, Leave War, Inputs pages, Tracker | — | no amendment marks | MUST NOT, because none draws the schedule's changed items |

## 3. Files and order

Each step: its failing tests first, then the change, then those tests and the touched suites green, then
`npm run build` for the type check (`tsc --noEmit` reports nothing here). One branch, one pull request, opened once
step 5 is built. Opus builds every step (D2964); the Fable checkpoints are named where they fall.

**Step 0. Before any code** (host). Rounds 1 to 3 are answered and recorded (D2970, D2971, D2974 to D2977, D2980 to
D2982). Still needed: his answers to round 4 (1.8). What each holds up: card 1 and card 2, parts of step 3a; card 3,
nothing built either way unless he picks B; card 4, one rule in steps 2 and 3; card 5, part of step 7; card 6, part
of step 3a; card 7, one rule in step 3; card 8, part of step 6; the three "say if wrong" lines, parts of step 3a and
one test of row 15. Steps 1, 2, 3, 4 and 5 can be built before he answers, each open case left exactly as today.
Every answer is recorded as a ruling the moment he gives it, before the work it implies. Open `raptor-port/docs/design-practices.md` head,
§0, §4, §6, §9; `scheduler.md`, `design.md`; `performance.md` Part 1; `ui-contracts.md` §Amendment marks on screen.
Take the next free ruling numbers only after checking every open branch (the multi-squadron branches hold ranges).

**Step 0b. The board's baseline, before step 1.** No existing gate compares the Scheduler Board's HTML when nothing
is amended (`parity.test.ts` and `html.test.ts` cover the reference's view week only). Commit one test first that
stores, for every day of the untouched seed week, the board's HTML and the editable week's day HTML, and compares
every later step against it. It passes when written: a guard, so a stray attribute or a key on a day with no
amendment turns it red.

**Step 1. The seven colours.** `src/engine/publish.ts` (`AL_COLORS` at 1183, its comment) and
`src/ui/scheduler/04-pucks-sections.css` (the eight `--alc` rules at 604 to 611, the catch-all becomes pink). Nothing
else. Smallest step; after it every tag and mark wears the new colours in the old shapes.

**Step 2. Which marks are "older".** The only logic in the job, and the high-risk part.
- **Fable checkpoint, before the code (D2964):** a fresh Fable helper writes the rule as a short table from his
  rulings D2970 and D2971: for each face (the working copy, the issued face, View-only Sched's working draft, a look
  at a version on the week, a look at a version on the board, a look at a plan, a draft day) which amendment counts
  as newest, and what an Unpublish does to it. The step's tests are written from
  that table. **And after:** a different fresh Fable helper checks the step's finished change against the table
  before step 3 starts.
- What is needed: every published mark knows whether it belongs to the newest published amendment *of the version on
  screen* for its day. Recommended shape: `alAttr` adds one more attribute to an older published mark (say
  `data-alo="1"`), and the stylesheet does the rest. Nothing is stored; no saved data changes.
- "Newest" comes from the version, never from the marks present (D2971): the live working copy and the issued face
  use the day's current version; a look uses the version looked at (D2970), which the swap already names. After an
  Unpublish the previous amendment is the newest again, by itself; and no published mark on the day may then carry
  a number above the day's version (a test below holds it).
- **The trap in "one value per day":** `dayCurVer` reads the live day, which the snapshot swap does not change. A
  value remembered by day number, or read from `dayCurVer`, gives the live answer inside a look at an older version,
  and AL3's changes would then read as older in a look at AL3. The value must come from the version on screen (the
  swap's own, or the one the board's strip is handed), and anything remembered must be keyed by day and version.
- The extra attribute leaves `data-alp` and `data-alc` as they are: the note's public-toggle reads `data-alp=` out of
  the mark's text (`html.ts` 856 and after), and a test below holds that it still finds it.
- Constraints the readers will hold it to: `alAttr` runs thousands of times a paint, so no walk of the amendment list
  per cell (one value per day per paint, however the builder carries it); a week with no amendments must emit
  byte-identical HTML (the parity and html gates), so the "nothing is marked anywhere" short-circuit stays first;
  `publish.ts` is in `src/engine/`, so the change there is this behaviour only, in the file's own style.
- Files: `src/engine/publish.ts` (`alAttr`, 1363), `src/ui/html.ts` (`withDaySnap`, 132, or the day renderers, to say
  which version is on screen), `src/ui/board.ts` / `board-html.ts` only if the board draws a look outside the swap.

**Step 3. Words: colour and the line.** Mostly `04-pucks-sections.css` (612 to 712). Port the try-out's
`src/looks.css` rules for look C into the app's own rules, without `!important` and without the `alx-` classes: text
takes the colour; underline 1px at offset 0, solid / dotted, not on an older mark; the trailing "ALn" `::after`
rules, the under-a-time rule and the cell outlines go; stores chips take the colour, and the "CX", "!" and
"standalone" tags in the same cell keep theirs; View-only Sched's working draft takes the waiting rules too
(roll-call 8: today's rules are scoped to Edit Schedule and the board by id). The buttons that wear a mark must be
named in the rules, which today cover only `span, b, i, div` and `button.inpedit`: the request's pill (row 14) and
the Traffic button `.airbtn` (step 7).
- **The board's line is NOT the try-out's.** The try-out's board rule (a background line `calc(100% - 12px)` wide
  inside the box) is exactly what D2977 replaced: do not port it. The line runs under the changed words only.
  **First task of the step, before any rule is written:** a short probe in Chromium and WebKit — does
  `text-decoration` on an `<input>` and on a `<textarea>` underline the box's own typed words, solid and dotted, in
  the amendment's colour? If it does on both, use it: the line then follows the words by itself while typing, in a
  narrow time box, in a wide box with short words and in a remark wrapped onto two lines, with no measuring and no
  cost on the paint path. If it does not on either engine: the fallback is one shared canvas text measure for the
  marked boxes only (never every box), written to a custom property the box's foot line reads, measured again on
  that box's own input event and on a width change; and if that cannot follow a remark wrapped onto two lines, the
  wrapped case is drawn and put to him before it is built (D1625), never settled by the builder. The earlier
  revision's claim that the box's own underline "cannot reach" its words was never measured.
- **The request's pill (row 14, D2981):** the dotted line under "OL", the pill's own text and background colours
  kept; the try-out's generic recolouring rule is excluded for it by name. Once the amendment is out: as today
  until 1.8 card 4 is answered.
- The hover cue (`12-schedule-editing.css` 10) is left exactly as it is until 1.8 card 7 is answered.
- The emptied places are not this step's: step 3a. Also read, and change only if the new
rules catch them: `03-week.css` (the version chip, 405; the look's bar and edge, 520 to 524), `08-windows-tools.css`
474 (the Amendments box tag), `10-board-history.css` 466, `11-drag.css` 105, `20-changes-quals.css` 143 to 152. The
missing-time rules (`04-pucks-sections.css` 568 to 577) are left alone except the one line that places the waiting
mark inside an empty box (575), which must still hold with the new line. The old comments that told the story move
to the commit message; the measured facts go into `ui-contracts.md`.

**Step 3a. Emptied places: the markup** (new; D2975, D2980). Not a stylesheet step: most emptied places draw no
element today, so there is nothing for a rule to style (roll-call 4, 13a, 26, 26d).
- **Fable checkpoint, before the code (D2964):** a fresh Fable helper writes, from D2975 and D2980 and his round-4
  answers, one table: each emptied place (cockpit seat, desk, remark, area, and whichever of 1.8's cards he has
  answered) by each face (Edit Schedule, View-only issued, View-only working draft, the working board, a look on the
  week, a look on the board, a plan, a draft day, OIL mode) → which of the three marks, or none. The step's tests
  are written from it; a different fresh Fable helper checks the finished step against it.
- Settled, built now: (a) an emptied cockpit seat on the week: all three states on the seat element it already draws
  (`slotCell`, `html.ts` 610 to 611); (b) the same seat on the working board: `sbSlot`'s empty place asks `alAttr`
  for its key (`board-html.ts` 927); (c) a desk on Edit Schedule and the working board: the cell's "+ ADD" strip
  carries the seat's mark when the seat under it was emptied, drawn with the puck's corner mark, visible at rest
  though the strip itself stays as it is (`lCell` / `ADDZ`, `html.ts` 779 to 783; the board's people cells reuse it);
  (d) a deleted remark and a cleared area: a short mark where the words were — dotted, solid, then the dot — on
  every face, which on the read-only week means the empty remark draws a marked element where today it draws none
  (`html.ts` 835).
- Waits on him, built only after his answer, each left exactly as today meanwhile: the pages with no "+ ADD" box and
  the board's read-only "— FCP empty —" place (card 1); a row that keeps other people, and a sim seat (card 2);
  stores taken off to none (card 6); any other emptied typed box and the board's grey hint (the "say if wrong"
  lines 1 and 3).
- Rules for all of it: nothing gains room — a row with an emptied marked place is exactly as tall as the same row
  unmarked; a place that was **never** occupied or typed in draws nothing new (the pristine baseline of step 0b and
  the parity gates hold it); a place filled again loses its emptied mark and wears the ordinary one; typed back to
  what was published, it shows what it showed before (D98).
- Files: `src/ui/html.ts` (`lSeat`, `lCell`, `slotCell`, the remark and area builders), `src/ui/board-html.ts`
  (`sbSlot`, the sim's `seatCell` / `xSlot` only if card 2 says so), `04-pucks-sections.css`. Any hover title an
  emptied place gains is a new string for the words read (section 4).

**Step 4. Pucks: the number and the small mark.** Same stylesheet: `.seat[data-alc]::after` (number, or the small
mark when older), `.seat[data-aln]::after` (hollow dotted number), the OIL-count offset rule, the drag veil.
`lift-css.test.ts` 470 pins exactly one rule with the selector `.seat[data-alc]::after` (the drag copy depends on
it): keep the number in that one rule and give the older dot its own, different selector, or rewrite the pin with
its purpose kept.

**Step 5. The "Changed in" line.** A new small builder beside `signedLineHTML` in `src/ui/html.ts`, called where the
Signed line is called (the week's day head on both pages, `board.ts`'s sign strip and its preview strip). Its
contract, from D2982 (first line), D2970 and D2971 — the builder does not take it from the try-out, whose script
gathers the marks on screen:
- **It is handed the version on screen**, as `signedLineHTML` is; it never reads the live day by itself. The board's
  strip is built outside the snapshot swap and passes the looked-at version (`board.ts` 453).
- **Published entries:** every amendment of the day from AL1 up to the version on screen, whether or not any mark of
  it survives. The version on screen is drawn as the newest (solid line); the rest colour only.
- **The "waiting" entry:** only on a working-copy face (Edit Schedule, the working board, View-only Sched's working
  draft), and whenever the day has any change to go out — asked of the app's one answer for that (`dayHasChanges`,
  `publish.ts` 943, the same comparison the pending count reads), never of the raw waiting marks, which miss an
  OIL-only change and a request filed after publishing. Never on the issued face, in a look, or on a plan.
- **Its place:** after the Signed line. It is its own call beside `signedLineHTML`, not nested in it, so a version
  with no signers recorded (old stored data only, D56 — the app cannot publish without the four) still gets its key.
- **Nothing** on a draft day, on a plan, or on a published day at the Original with nothing waiting.
The first planner's other choice (list only amendments with a mark showing) is dropped: D2982 ruled against it.
Styles in `03-week.css` beside `.signedln` (wraps on a phone; names never break mid-word). A screen reader gets
"Changes on this day: AL1, AL2, AL7 waiting".

**Step 6. The other tags.** No code expected: check 31 to 38 of the roll-call in the running build, fix only what the
generic rules now catch by accident (the Amendments box and the day details panel are plain spans with `data-alc`).
The "Publish ALn" buttons (row 39a): words and disabled state untouched, checked on the week, the board and the
Amendments box at AL1, AL6 and AL7+; a colour only if he picks B on 1.8 card 8, drawn for him first.

**Step 7. [AL-MARK-GAPS].** The typed sim crew name (week and board) reads `alAttr` for its key: built without
waiting, a fault fix in the ordinary look. The Traffic button, firm since D2976: on Edit Schedule (`html.ts` 1948)
and the working board (`board.ts` 192) the button asks `alAttr` for the wave's Traffic key, `tr:<day>.<wave>`
(`Modals.tsx` 118), and step 3's rules name `.airbtn`. The same line of `html.ts` draws View-only Sched's button, so
the mark is gated to the editable week until 1.8 card 5 is answered; the board in a look has no button and gets
nothing until then.

**Step 8. Records, in the same pull request.** `ui-contracts.md` §Amendment marks on screen rewritten as built;
`scheduler.md` lines for D92/D93, D2618, D2619 and D362 (its line still says "AL7's orange") rewritten "as built",
D1784's line and full row marked narrowed by D2981 (and by his answer to 1.8 card 4, if A); the full rows of D92,
D93 and D362 marked narrowed; D91's full row (already narrowed by D2975) and its page line rewritten "as built"; the
behaviour register's AM19 rewritten (D2975's own row names it); his answers recorded as rulings the moment he gives
them, before the work they imply; every code comment that speaks of one of this plan's former readings cites the
ruling that answered it (`ruled D2970`, `ruled D2982`), and one still open carries `READING D<n>`; `design-practices.md` §4's table row "An AL tag's colour";
`feature-impact.md` Publishing / AL row; `file-map.md` (a row for the try-out folder; new test files);
`OUTSTANDING.md` both items; walk ledger; evidence sheet. A change inside `src` trims no document (D29).

### Tests to write first (each must fail before its step)

A row whose last cell says "guard" passes when written and is there to stay green; it is not offered as a test that
fails first. Every other row must be seen to fail before its step's change is made.

| Step | Test | Fails today because |
|---|---|---|
| 1 | `publish.test.ts`: `alColor(1..7)` are his seven, `alColor(8)` and `alColor(12)` are pink | old colours |
| 0b | new: the board's HTML and the editable week's day HTML for every day of the untouched seed week equal a stored copy | passes when written; a guard |
| 1 | new: the stylesheet's eight `--alc` rules equal `AL_COLORS` (read the CSS file, as `amendretest.test.tsx` already does) | passes today (the two old lists agree); a guard, written before the colours change so it fails if only one list is changed |
| 1 | `publish.test.ts`: dark letters on each colour ≥ 4.5 (exists; must still pass) | passes; guard |
| 2 | unit (new file beside `amendbatch.test.tsx`): Monday ORIG → AL1 (a time) → AL2 (a name) → a remark waiting: AL1's mark is older, AL2's is not, the waiting one is neither | no older flag |
| 2 | …AL3 changes only OIL (and, separately, only deletes a row): AL2's mark is now older; nothing on the day is "newest" (D2971) | — |
| 2 | …Unpublish AL3: AL2's mark is newest again; no published mark on the day carries a number above the day's version | — |
| 2 | …a look at AL1 while the day is at AL3, on the week and on the board: AL1's mark is not older (D2970); back on the live copy AL1's is older again (the memory trap of step 2) | — |
| 2 | …a block note changed on a published day: the public-toggle still finds `data-alp=` in the mark's text | passes today; guard |
| 2 | …a value typed back to what was published: nothing pending, and the earlier published mark is back, older or newest by the day's version (D98, `drafts.ts` 805) | passes today for the mark; fails for "older" |
| 2 | …a look at a parked plan: no mark of either kind | passes today; guard |
| 2 | …Tuesday at AL1 is untouched by Monday reaching AL3 | — |
| 2 | …the same cell changed in AL1 and again in AL3 wears AL3 only | passes today; guard |
| 2 | a week with no amendments: week and board HTML byte-identical to before (existing parity / html gates) | guard |
| 3 | `amendretest.test.tsx` (rules read from the CSS): no rule draws `'AL' attr(data-alc)` on a text mark; no outline in `--alc` on area, time, remark, in-time cells or board boxes; the line rules exclude an older mark | old rules present |
| 3 | browser test (new `e2e/al-look.spec.ts`, 402 and 1536, week, view page, board): a changed time, name, area, remark has the AL's text colour; underline solid / dotted / none by age; `::after` content is none; a marked row is exactly as tall as the same row unmarked | old look |
| 3 | browser test: the try-out's clearance measure ported (`mock/…/src/measure.js`): ≥ 2px under every line, none cut | no line there today / different offset |
| 3 | browser test, the board (D2977): the line's left and right ends are within 2px of the words' own, in a narrow time box, in a wide callsign box holding "VIPR", and in a remark wrapped onto two lines; it follows the words while typing | whole-box outline today |
| 3 | browser test (D2981): a waiting request's pill on the board has no dotted outline, a dotted underline under "OL", and the same text and background colours as an unmarked pill | dotted box today |
| 3 | browser test: in a cell whose stores changed, the "CX", "!" and "standalone" tags keep the colours they have unmarked; the unchanged remark's words keep theirs | cell box today |
| 3 | browser test: an emptied time on a published day keeps its outline, same size as before, with the waiting line inside (roll-call 27) | guard for the live missing-time rule |
| 3a | unit, one per place — cockpit seat (week, board), desk (week, board): emptied and waiting → the place carries the waiting attribute; published → the published one; a later amendment out → the older one; refilled → the ordinary mark; a never-occupied seat or desk → nothing | week cockpit: only the published state exists; the rest: no element or no attribute at all |
| 3a | unit: a deleted remark and a cleared area on the **read-only** week and in a look draw a marked element in the issued and the older state | no marked element is drawn (`html.ts` 835) |
| 3a | browser test, 402 and 1536, week, view page (issued and working draft), board: each settled emptied place draws its mark in all three states; the older one is the dot; the row is exactly as tall as the same row unmarked | waiting on Edit Schedule shows a dotted line under the hint; the issued and older states show the old tag or nothing |
| 3a | per card of 1.8, once answered: the same three-state tests for that place on the faces his answer names; and for an answer of "no mark", a test that it draws none | — |
| 3 | browser test: View-only Sched's working draft shows a waiting word coloured and dotted; its issued face shows none | no mark there today |
| 4 | browser test: newest and waiting puck: `::after` content is the bare number; older: no content, box smaller in width and height than the number's; puck edge styles untouched | "AL3" |
| 5 | unit: the key's HTML for the staged Monday; none on a draft day; none with nothing changed; after the Signed line on the week, the view page and the board | absent |
| 5 | unit (D2982): a day whose newest amendment only changed OIL lists it, drawn newest; an OIL-only change waiting shows "waiting"; a request filed after publishing, alone, shows "waiting"; an amendment none of whose marks survive is still listed | absent |
| 5 | unit (D2970): the board's strip and the week, looking at AL3 on a day at AL6 with changes waiting: lists AL1 to AL3, AL3 newest, no AL4 to AL6, no "waiting" | absent |
| 5 | unit: the issued face of View-only Sched never shows "waiting"; its working draft does; a version with no signers recorded still gets its key | absent |
| 6 | browser test: "Publish ALn" on the week, the board and the Amendments box keeps its words, its disabled state and (until 1.8 card 8) today's colours | passes today; guard |
| 5 | browser test: at 402 the line wraps inside the day, no sideways scroll | absent |
| 7 | unit: a changed typed sim crew emits the mark attributes on a published day, none on a draft | none emitted |
| 7 | unit (D2976): a wave's Traffic changed on a published day → the editable week's and the working board's "Traffic" button carries the waiting mark, then the published one, then the older one; none on a draft day; none on View-only Sched until 1.8 card 5 says so | none emitted |
| 7 | browser test: the marked "Traffic" word has the amendment's colour and line and the button is exactly its unmarked size | no mark |
| 15 | unit and browser: on a published day with a renamed item and a replaced puck, entering OIL mode on the board shows no number, dot or line on the mode's own drawers; leaving it brings them back | passes today for the old marks; guard for the new |

### Existing tests that pin the old look and must be rewritten (never weakened: each keeps its purpose)

Line numbers are as on `main` at `96a4a566f`; the builder re-reads each before changing it.

- `src/engine/publish.test.ts` 295 to 300: the old colour values.
- `e2e/amendbatch.spec.ts` about 35 to 60: "a changed puck wears its ALn tag" expects `::after` content to match
  "AL". Rewrite to number / small mark; keep the half that proves the puck's edge is untouched (D92, D93).
- `e2e/og-tag-count.spec.ts`: its `ALn` cases measure the tag's place and size on a lone puck and beside the OIL
  count. Rewrite the sizes for the number and the small mark; the "OG" cases stay as they are.
- `e2e/geometry.spec.ts`: "a changed time's ALn tag sits under the time". The tag is gone; replace with "a changed
  time adds no height and is not cut" in the same narrow boxes at both widths.
- `e2e/changeswin.spec.ts` about 190 to 203: reads the "AL1" tag as the seat's `::after` beside the new-to-you dot.
  Rewrite to the number; keep the proof that the dot never takes the tag's place.
- `src/ui/amendretest.test.tsx`: "the hollow ALn tag, on every surface (D93)" matches a `content:` rule. Rewrite to
  the hollow number; keep "no outline on the seat or the puck".
- The missing-time rule's own tests (unit and browser, from pull request 858): must pass unchanged; any that reads
  the dotted waiting mark inside an empty box is rewritten for the new line, keeping its size proof.
- `src/ui/html.test.ts` about 718: after publishing AL2 it asserts the whole day's HTML does not contain `>AL1<`.
  The key will read "Changed in AL1 AL2" (D2982), so it goes red. Rewrite it: narrow that assertion to the day
  head's slice (the test's own `head()` helper, about 700), keeping its purpose — the day's tag names the current
  version only. Never satisfied by leaving AL1 off the key.
- `src/ui/lift-css.test.ts` 470: pins one rule for `.seat[data-alc]::after`; see step 4.
- Pass unchanged, and must: the rest of `html.test.ts` (the version tag cases), `planselector.test.tsx`, `pubsweep.test.tsx`,
  `editweek.test.tsx` (the day's version tag still reads "ORIG" / "AL1"), `unavmark.test.tsx`, `interact.test.tsx`,
  `mission-role-interim-fixes.test.tsx`, `ALPanel.test.tsx`.
- Not gates, left as history: the old walk scripts under `scripts/handpass/am/` and `sf/sf-d4-altag.mjs` (they carry
  the old colours and tag shapes; new walk scripts are written for this job).

## 4. The bug check

### Tier: FULL

| # | Question | Answer |
|---|---|---|
| 1 | Money / OIL | NO: no figure, count or credit is read or written; only how a mark is drawn |
| 2 | The published record | **YES**: it changes how every amendment reads on the issued face and in a look at an older version |
| 3 | Saved data | NO, on condition: "older" is worked out at draw time and nothing new is stored. If the builder stores anything, YES. It becomes YES if he picks A on 1.8 card 4: a request's Unavailable row has no published mark in the saved book today, so marking it once out means saving one |
| 4 | A shared drawer | **YES**: `alAttr` feeds 28 call sites; the rules style every surface |
| 5 | A new gesture or mode | NO: nothing new to press |
| 6 | A new surface | **YES**: the "Changed in" line, a new kind of row on three screens |
| 7 | Roles | NO: who sees which face is unchanged; proved by the walk on a member's View-only Sched |
| 8 | The warning list | NO: no warning, ring or flag is touched; proved by "the puck's edge is untouched" and "the missing-time outline is untouched" |

Question 2 alone makes it FULL, as the backlog line says. Order: build → pull request → the rules sweep (below) →
roll-call (section 2, re-read against the built code) and door check (none: no new gesture) → sizing step → walk →
fix → the reads → fix → re-walk what the fixes touched → sheet → his look → his "merge live".

**The rules sweep** (the order's §5, FULL row, first item; both round-2 readers found it missing). One table on the
evidence sheet, filled before the walk is called complete: a row for each ruling, a cell for each face, each cell
"holds (picture)", "does not apply, because…" or a fault. No blank cell.
- Rulings: D91 as D2975 leaves it, D92, D93, D97, D98, D110 and D111 (the ORIG seal), D172 (the "OG" tag), D1784 as
  D2981 leaves it, D2618, D2619, D2735 to D2738, D2970, D2971, D2974, D2975, D2976, D2977, D2980, D2981, D2982 (its
  four lines, one row each), and each ruling his round-4 answers make.
- Faces: Edit Schedule (the week); View-only Sched issued; View-only Sched working draft; the working Scheduler
  Board; a look back on the week; a look back on the board; a parked plan; a draft day; the board in OIL mode.
- It is what catches a ruling that holds on Edit Schedule and not on a member's issued page (the emptied desk of
  1.8 card 1 is that very case).

Also in a FULL: the case seeded into the demo data. When the study was made the demo week had no amendment at all,
which is why none of this was ever seen in ordinary use (lesson 25); the week was remade on 27 Nov for the
missing-time rule, so check first. Seed one day with an original, two amendments out and one change waiting, if the
demo's rules allow it; otherwise say so on the sheet.

### Walk scenarios — the first planner's list, kept as a seed only

The walk's real lists are designed after the build by Astra and a fresh, blind Fable helper, each blind to the other
and to this list; the host (Opus) combines them and then checks nothing below was lost (D2443, D2964). Opus walks.

Staging: the study's own scripts (`stage.mjs` four amendments, `stage2.mjs` seven with AL7 waiting), re-run on the
build. They publish through the app's real buttons but make many of their edits by calling the app's writers
directly (`txtSet`, `fillSlot`), so they are fixtures for what a day looks like, never proof that a control works
(the order's §7.0). The walk therefore also makes, by hand through the real controls, at least once each: typing a
time and a remark, dragging a puck on and off a seat and a desk, deleting a remark, clearing an area, cancelling a
line, editing a wave's Traffic, filing a request on a published day, the four sign-offs, Publish AL, Unpublish. Each scenario at his iPhone's size (402, WebKit) and a
desktop (1536, Chromium), pictures cropped to the place, plus one desktop pass in a browser started at 125%.

1. The busy Monday, AL6 out and AL7 waiting, on Edit Schedule, View-only Sched (member signed in) and the Scheduler
   Board: only AL6 solid-lined and AL7 dotted; AL1 to AL5 colour only; no "ALn" word on any changed thing.
2. Publish AL7 while watching one AL6 time: its line goes, its colour stays; AL7's dotted lines turn solid; the
   "Changed in" line updates; the number on AL6 pucks becomes the small mark. No reload.
3. Reload, sign out and in, change week and come back: identical.
4. Unpublish AL7: AL6 is lined again, AL7's changes are dotted and waiting again, numbers hollow.
5. Undo the publish (the top bar's Undo) and Redo it: same as 4 then 2.
6. A day whose newest amendment only deleted a row: nothing lined (D2971); the key lists that amendment, drawn as
   the newest (D2982); the row's own place per his answer to 1.8 card 3.
7. A day whose newest amendment only changed what the day earns in OIL (an OIL switch): same.
8. One cell changed in AL2, changed again and waiting: dotted, AL-next colour, no trace of AL2; then typed back to the
   published value: nothing pending, and **AL2's published mark is back** — lined if AL2 is the day's newest, colour
   only if not (D98; the app restores it, `drafts.ts` 805). The earlier wording, "no mark", was wrong and would
   have had a walker report correct behaviour as a fault.
9. Look at AL3 with the eye from Edit Schedule and from the board, while the day is at AL6 (D2970); come back to the
   live copy: marks return to AL6-newest. In the look, on both pages, with changes waiting on the live day: the
   "Changed in" line reads AL1 to AL3, AL3 underlined, no AL4 to AL6, no "waiting" (D2970; the board's strip is the
   place it can go wrong). On View-only Sched: the picker's two choices only, the issued face with no waiting mark
   and no "waiting" on the key, the working draft with both.
10. "Load onto working copy" of an older version: only the things that differ from the day's current issued version
    wait (dotted); everything that is the same keeps its issued mark (D98; the app puts the current version's marks
    back first). The earlier wording, "everything waiting", was wrong.
11. A look at a parked plan on a draft day, and on a published day if the app offers one there: no mark and no
    "Changed in" line. A plan brought out on a published day, if the app offers it there: its differences read as
    ordinary waiting changes, no stray lines.
12. Two days side by side on a desktop: Monday at AL6, Tuesday at AL1, Wednesday draft. Tuesday's AL1 is lined;
    Monday's AL1 is not; Wednesday has no mark and no "Changed in" line. The peek day beside the week has none.
13. AL8 and AL9 on one day: both pink; the number on a puck reads 8 / 9; a two-figure number (AL10) fits the corner
    on a lone puck and beside the OIL count chip. Then AL10 out, so a word changed in AL7 and another in AL8 are
    both older: both plain pink, both older pucks a pink dot; picture it, and what tells them apart (the hover words
    on a desktop, the day's change list on a phone), for the "told with the build" line of 1.6.
14. Pucks: newest, waiting, older, on a pilot, a WSO and a white ground-crew puck; with a red, amber and grey
    warning ring, a dashed late ring and a dotted crew-rest ring; with the OIL edge and the OIL count; an emptied
    cockpit seat waiting, newest and older, on the week, View-only Sched and the board (D2975). The edge is never
    covered; the older mark is the quietest thing there.
15. Drag a marked puck, slowly and quickly, and drop it back: the lifted copy, the veil and the landing mark draw
    right; the corner mark is not smeared (lessons 2, 20).
16. Narrow boxes: a changed take-off over a changed landing; a duty's start beside its people; R / B on a phone.
    Nothing cut, nothing touching, row heights equal to an unmarked row (measured, not judged by eye: lesson 9).
17. A remark over stores chips with both changed in different amendments; a store pressed and waiting; a cell that
    also holds a red "CX", a "!" flag and a "standalone" tag, which keep their colours; the last store taken off
    with the remark staying, per his answer to 1.8 card 6 (until then: pictured as the known gap).
18. Emptied things (D2975, D2980): a remark, an area, a cockpit seat and a desk, each waiting, newest and older (the
    dot), on Edit Schedule, View-only Sched (issued and working draft), the board and in a look back; then refilled
    (the ordinary mark) and, separately, put back as published (D98). A desk and a seat that were never filled:
    nothing. Each card of 1.8 as he answered it: the read-only desk, a row with others left, a sim seat, stores to
    none, a deleted row, a blank row's two times cleared and sent out. An emptied
    time on a row with people, on a published day: grey outline, the waiting line inside it; press Publish AL and
    be refused: the outline turns red, the line stays; type the time back: both go (D2853, D2865); the same on
    View-only Sched's working draft, where there is no outline.
19. A request filed after publishing: its Unavailable row on the week and the board (the dotted line under its
    words, no dotted box, its box's colours kept: D2981), in and out of OIL mode; a request for several people; then
    accepted onto the Ground Programme; then the amendment published (per his answer to 1.8 card 4; until then the
    Unavailable mark goes, D1784). With only that request waiting, the key shows "waiting". In OIL mode on the board:
    a renamed item and a replaced puck show no amendment mark, the key stays, and leaving the mode brings the marks
    back (roll-call 15).
20. A Common Programme row of several named people where one man is added and one taken off on a published day
    (D113, D736): a number on the added man; where the other stood, per his answer to 1.8 card 2 (the earlier
    wording, "on the added man only", decided that card). Separately, a row holding an ALL AVAIL puck whose crowd
    changed: nothing new on the row in this job (roll-call 23).
21. Type in a box that wears a published mark: while typing, after leaving it, after an invalid time is refused; on
    the board, the line stays under the words as they grow, shrink and wrap (D2977). Hover and focus on Edit
    Schedule: an older, a newest and a waiting mark each at rest, under the mouse and with the typing cursor in it,
    pictured side by side (the cyan hover line, 1.8 card 7).
22. The "Changed in" line: one amendment; seven; waiting only (ORIG + changes); on a phone where it wraps; under a
    Signed line with long names; on the board's strip with the panel dragged narrow; with the keyboard open on a
    phone (it must not push the day's controls off); beside "N items missing a time" in the sign-off line.
23. Every tag that keeps its words (roll-call 31 to 38): new colours, readable letters, no stray underline.
24. Hover and history: hover words on a newest, an older and a waiting mark, and on an emptied place; the History
    bubble; "N pending" opens the list and a tap lands on the marked place, an emptied one included.
25. The plain-user round (D1557): publish a day, change three things, sign, publish AL1, read it as a member on a
    phone, export the CSV and the PDF (no marks, label right: lesson 18 is why the PDF is opened, not assumed).
26. Break tests, one per surface: remove the older rule (every AL lined), remove the colour for AL7+, put a tag's
    words back: each must turn a named test red.
27. His own devices: the look on his iPhone is his (Apple's font; a 1px line at offset 0 and a 5px dot are exactly
    the things a real phone may draw differently: lessons 6, 21, 22). Ask him for that look in particular.
28. The typed sim crew name changed on a published day, week and board: marked like any name. A wave's Traffic
    changed (D2976): the word on the button waiting, newest and older, on Edit Schedule and the working board, the
    button its usual size; on View-only Sched and in a look back on the board, per his answer to 1.8 card 5.
29. "Publish ALn" on the week, the board and the Amendments box at AL1, AL6 and AL7+: words, disabled state and,
    until 1.8 card 8 is answered, colours as today.

### Readers (D2964)

- **This plan:** revised by a fresh Fable helper (done, 29 Nov 26); red-teamed by Astra and a fresh, blind Opus
  (round 2 done, 30 Nov 26); revised again from their two reports by a fresh Fable helper (done, 30 Nov 26). Whether
  the second revision gets a round of its own is the host's call: design red-team loops are capped at about three
  rounds, and what the code read and the walk must then hold is named in each step.
- **Step 2, the high-risk step:** a fresh Fable helper decides the rule table before the code and a different one
  checks the finished step (section 3, step 2).
- **Scenario design:** Astra and a fresh, blind Fable helper, each blind to the other and to the seed list above,
  combined by the host (D2443).
- **Finished code, each blind, same brief:** Astra; a fresh Opus that did not build it; a fresh Fable helper. The
  brief asks for absences against the roll-call, the hot-path cost, the parity guarantee, "newest from the version,
  not from the marks", and the missing-time outline left whole. It carries the D56 exclusion and D785 (no non-admin
  scheduler).
- No security read: no sign-in, permission or what one person sees of another changes.
- **Step 3a, the emptied places:** a fresh Fable helper writes its table before the code and a different one
  checks the finished step (section 3, step 3a).
- **The words (D2441):** every new or changed string a person reads goes to one fresh Fable helper together, Opus
  drafting: "Changed in"; "waiting"; the screen-reader sentence for the key; any hover title or screen-reader name
  an emptied place gains; the hover title of the marked "Traffic" word. "Changed in" and "waiting" are his ruling's
  own words (D2619, D2982) and are left as ruled; the helper reads them with the rest for fit.
- Each fix round that rewrites logic gets its own narrow read by a fresh Opus (at most about three rounds); a fix
  that touches step 2's rule goes back to a fresh Fable helper as well.
- If Astra or a Fable helper cannot run: a fresh Opus in the seat, and the job goes on the reads-owed list for his
  call. His Fable allowance resets Monday 30 Nov, 19:00 (his figure); the Fable seats are five short helper runs.

### The drawing check (D1494, D1495)

- The approved drawing is the try-out set to "Your pick" (`raptor-port/docs/mock/2026-11-26-al-colours/`, its
  `src/looks.css` and `looks.js`), with the older puck mark as redrawn for D2737.
- First re-stage and re-capture the busy day on the build's base (section 0, point 3) and re-shoot the page's still
  pictures, which still show the old wide tab. In the fresh capture the empty time boxes wear the app's own
  missing-time classes; the try-out's stand-in rules for them are dropped or pointed at those classes.
- A spec under `raptor-port/scripts/drawcheck/specs/` measures, on the same staged Monday in the built app and in the
  try-out, at 402 and 1536, on all three screens, with AL7 waiting and with all out: each mark's text colour, line
  style, thickness and distance under the baseline; each puck mark's size, place and colour; the key line's place,
  size, letter style and entries; on the board, each line's two ends against its words' own (D2977), never against
  the box; each emptied place's mark in its three states. Every difference over about 2px or any colour
  difference is listed with marked pictures side by side.
- **The try-out is corrected before it is compared against**, each correction named on the sheet: its board line
  (the box-wide `calc(100% - 12px)` rule) replaced by the line under the words (D2977); its request pill left in its
  own colours (D2981); its "newest" taken from the day's version (D2971); its key built from the versions (D2982);
  the emptied places as drawn on the questions page (`img/rm-*`). A build that matched the uncorrected try-out
  would be wrong on each of these.
- Run as each of steps 3, 4, 5 is built and after every fix; red until each difference is fixed or he rules to keep
  it. Known differences to name to him, not hide: the corrections above; anything his round-4 answers change; the
  missing-time outline, grey before a refused press where the try-out drew it red throughout.

## 5. Risks and knock-on effects

1. **"Newest" worked out from the wrong thing.** First step: AL2 lined on a day at AL3. Second: a reader takes old
   changes for the latest and misses that AL3 removed a row. Third: on a look at an old version the page reads
   differently from how that version read on its day. A fourth way in: a value remembered per day, or read from the
   live day, inside a look (step 2's trap). Guard: the Fable checkpoints, step 2's tests, scenarios 6, 7, 9.
2. **The hot paint path.** `alAttr` is called per cell per repaint. A per-cell walk of the amendment list would slow
   every week with amendments, worst on his slow work computer ([APP-SPEED]). Guard: one value per day per paint;
   the reader's brief; time a repaint of the busy Monday before and after.
3. **Parity.** Any attribute emitted on a week with no amendments breaks the byte-compared view week. Guard: the
   empty-book short-circuit stays first in `alAttr`.
4. **Colour on words where the ground is not dark.** The try-out measured the week's panels and the board's boxes.
   Not measured: a marked word on the board's coloured type pill, in the amber in-time strip on the board, in a
   focused typing box (the app's blue focus ring beside azure), on a selected / highlighted row, under the search
   highlight, and under the History hover. Second step: lemon or mint words on a pale tint drop below readable.
   Guard: scenario 21, 23 and a contrast measure in the drawing check for each ground the walk meets.
   The hover cue is a line of its own: on Edit Schedule the cyan foot line under the mouse sits under an older
   change that by rule has none, and beside AL6's azure (roll-call 18a). His to settle, 1.8 card 7; pictured in
   scenario 21 either way.
5. **Colour that already means something.** Orange words in Personal Inputs, green times beside Duties' green
   labels, azure beside the waves' cyan, pink beside warning red and beside the red missing-time outline: he was
   told and ruled to keep them (D2736, D2738). Knock-on: once such a change is no longer the newest it has colour
   only, so in those sections an older change can pass unseen. Accepted by ruling; the walk pictures those exact
   spots so he sees it once more in the build. (Personal Inputs is to become "To review", D2883, not built: the
   orange section stays for now.)
6. **Marks that vanish with the outline.** An emptied place (D2975) and any marked thing that is a container rather
   than words (the in-time strip, a remark cell with only chips) had a box and now rely on text or on a mark that
   must be drawn on purpose. Most emptied places draw no element at all today, so a styles-only build would pass
   on Edit Schedule and show nothing on a member's page. Guard: step 3a and its Fable table, its three-state tests
   on every face, the rules sweep, scenarios 17, 18.
7. **Accidental catches by the generic rule.** Any span with `data-alc` now takes the colour and maybe a line: the
   Amendments box tags, the day details list, the key's own entries, the pending list's chip. Guard: step 6.
8. **The puck corner is crowded.** Number or small mark, the "OG" tag, the OIL count, the role chip, the new-to-you
   dot, the drag veil all use that corner. A two-figure number is wider. Guard: scenarios 13, 14, 15;
   `og-tag-count.spec.ts`.
9. **AL7 and later look alike.** Two pink amendments on one day cannot be told apart on words (1.6). The "Changed in"
   line lists both but cannot say which word belongs to which; a newest or waiting puck's number can, an older
   puck's dot cannot. For one older word or puck, the hover words answer it on a desktop and only the day's change
   list on a phone. He ruled the palette knowing colour alone cannot tell them (D2982, third line); this plan adds
   no new phone gesture for it. Shown in scenario 13 and said at his look.
10. **A phone has no hover.** With the words gone, a phone reader learns which amendment an older colour means only
    from the "Changed in" line — for AL1 to AL6, whose colours differ; for AL7 and later, not even from it (risk 9).
    If that line is scrolled out of view the colour is unexplained. Not a fault under his ruling; say it at his
    look.
11. **Other jobs that meet this one.** [END-TIME-GUARD] is live: its outline and this look's line now share an empty
    time box, in this job (roll-call 27, scenario 18); its owed Fable reads (D2864) are a separate follow-up and
    may touch the same rules. [ALL-AVAIL-WINDOW-FLAGS] (D2333, D2429, D2430: every change tags the puck, a man who
    left stays crossed out with the tag) must be drawn with this puck mark. A request for several people is to be
    one row under Unavailable (D2777): the waiting mark stays on the row's one name tag. [BELL-WORDS-CLEAR] and the
    wording pass: no clash, sentences keep "AL3". The multi-squadron build: another squadron's day viewed read-only
    wears the same marks; nothing here is per squadron, but its branches change the same week and board files, so
    whichever merges second brings `main` in and re-runs the drawing check.
12. **Old pictures and guides go stale.** Every walk picture, mock-up and guide slide showing "AL1" tags is now of
    the old look. None is deleted; the evidence sheet says from which date the look changed.
13. **A reading left in the code.** The three readings this plan once carried are now his rulings (version labels
    keep their words, D2982; View-only Sched's working draft marks waiting changes, D2982; a look back, D2970): a
    code comment cites the ruling, never "the agent's reading". The readings open today are the eight cards and
    three lines of 1.8: none is built before his answer, each open case is left as the app is today, and a comment
    on one carries `READING D<n>` (lesson 32, D2611).
14. **A red-team finding built as if it were a ruling.** Both round-2 readers recommended answers to cases his words
    do not name (the read-only desk, the row with others left, the Unavailable row once out, Traffic on View-only
    Sched). Each is a recommendation on a card, nothing more. Guard: 1.8; step 0's list of what waits on which card.

## 6. Rough sizes

| Step | Hours (agent) |
|---|---|
| 0. The questions page, rounds 1 to 3 (done); round 4: eight cards and their staged pictures (1.8), an emptied area drawn; re-stage and re-capture | 3.5 done; about 4 more, plus his time |
| 0b. The board's baseline test | 0.5 |
| 1. Colours | 1 |
| 2. "Older" marks, with its two Fable checkpoints | 3.5 |
| 3. Words: colour and line (the view page's working draft, the missing-time meeting and the board's line under the words, with its probe, included) | 5 |
| 3a. Emptied places: the markup, with its two Fable checkpoints (the settled places; each answered card adds about 0.5 to 1) | 4 to 6 |
| 4. Pucks | 1.5 |
| 5. "Changed in" line | 2.5 |
| 6. Other tags | 1 |
| 7. [AL-MARK-GAPS]: the typed name 1; the Traffic button 1; View-only Sched and the board's look, if card 5 is A, 1 | 2 to 3 |
| 8. Records | 1.5 |
| Drawing-check spec and its runs | 2 |
| Rewriting the pinned tests | 2 (inside the steps above where they fall) |
| **Build** | **about 28 to 33** |
| FULL check: the rules sweep 1.5, scenario design 1, sizing and walk scripts 2, walk 4 to 5, three reads 1.5, fixes and re-walk 2 to 3, sheet 1 | **about 13 to 15** |
| **Whole job** | **about 41 to 48**, three to four sittings; GitHub's run about 6 minutes each push. The rise since the 29 Nov figure is D2975's emptied places, which need new drawing code on every page, and the rules sweep |

Model (his D2964, for this job only, in place of the risk rule's "high risk: Fable builds"): the job runs in an Opus
chat, high. Opus builds, walks and keeps the records. Fresh Fable helpers, each a new helper: revised this plan;
decide and then check step 2 and step 3a; design the walk's scenarios beside Astra, each blind; take a reader seat
in the code read beside Astra and a fresh Opus; read the job's new words together.

## 7. What could not be checked

- Nothing was run, by the first planner or the revision: every statement about today's behaviour is from reading
  the code on `main`, not from the app, except the cleared remark's "today" (seen in the running app by chat 221).
  The second revision (30 Nov) also ran nothing: it re-read the code for every round-2 claim it acted on.
- He has seen and chosen the small dot (D2974): the earlier "no record" is closed.
- The key a changed typed sim crew name is filed under (roll-call 25): the drawers are found, the key is not. (The
  Traffic key is known: `tr:<day>.<wave>`.)
- Whether `text-decoration` underlines the typed words of an `<input>` and a `<textarea>` in both engines: believed
  so, not measured (a round-2 reader's probe would not render). Step 3's first task.
- Whether a man taken off the **last** place of a row keeps a key a mark can be read from: `slots.ts` trims trailing
  blanks; the waiting and published books are keyed apart from the list, so it should, but it was not run. The
  builder checks it before 1.8 card 2's answer is built.
- How an emptied area cell is drawn on each read-only face (roll-call 26d): read for the remark, not for the area.
- Whether the week's cockpit seat already shows anything while its removal waits (roll-call 4): the seat element
  carries the attribute; what the styles draw on it empty was not seen.
- Whether a parked plan can be brought out on a day already published (scenario 11): the view page's notes say
  stored plans are hidden once a day is published; not confirmed for Edit Schedule.
- Whether the demo week now carries an amendment (section 4).
- The try-out on a real iPhone, and AL5 to AL7 beyond the staged busy day, as the study already said.
- Design lessons: 150 is this job's. The numbers after it are no longer held for this branch (151 is another
  job's); a new lesson takes the next free number, checked when it is written.
