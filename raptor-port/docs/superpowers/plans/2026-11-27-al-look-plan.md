# [AL-LOOK] — build plan for the new amendment look

Written 27 Nov 26 by a fresh Fable planner, overnight, plan only. **Revised 29 Nov 26 by a fresh Fable helper (chat
221)** against `main` at `96a4a566f` (branch `claude/al-look-221`, level with it): plan and words only, nothing in the
repo changed, built or run. What the revision changed is listed in its report, not here.

Status of this plan: a DRAFT for its red team (Astra and a fresh Opus, each blind) and then his look. Not an approval
to build. Section 1 is written for him; sections 2 to 7 are for the builder and the readers.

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
- On the Scheduler Board, where a time or remark is a typing box, the line is drawn inside the box near its foot,
  never round it (the try-out he picked, D2619).
- A jet whose stores changed: the stores chips take the colour (their edge dotted while waiting); the remark's own
  words, which did not change, stay as they are (the try-out he picked, D2619).
- Nothing gets extra room. No row moves, grows or wraps because it is marked (the try-out's measured rule: at least
  2px clear under every line, nothing cut off).
- Hovering a changed thing still says "Changed at AL3" or "Edited, goes out as AL4" (unchanged; the study's point 4).
- An empty time box that the missing-time rule outlines (grey while drafting, red after a refused press: D2853,
  live) keeps that outline outermost, with the waiting line inside it, as the app already draws it today.

### 1.2 A changed puck

- The puck keeps its own colours and its edge keeps only its warnings (D92, D93, unchanged).
- Changed in the newest published amendment, or waiting: a small **number** in the puck's top-right corner, in the
  amendment's colour. Solid once out, hollow and dotted while waiting. It says "6", not "AL6". (D2619)
- Changed in an older amendment: a small plain mark in that amendment's colour, **smaller and quieter** than the
  number, never wider or bolder (D2737, design lesson 150). The try-out, redrawn after his correction, draws it as a
  5px dot inside the corner. See question 4.

### 1.3 The "Changed in" line

- Under the day's "Signed" line, one slim line: "CHANGED IN AL1 AL2 AL3 … ", each name in its colour and drawn as its
  marks are: the newest published one underlined solid, a waiting one underlined dotted with the word "waiting",
  older ones colour only. This is the key to the colours. (D2619)
- It appears wherever the Signed line appears: Edit Schedule, View-only Sched and the Scheduler Board (D95, D102 for
  the Signed line; the try-out for the key).
- A day with nothing changed shows no such line.

### 1.4 The seven colours

AL1 lemon, AL2 orange, AL3 mint, AL4 lilac, AL5 green, AL6 azure, AL7 and every later one pink (D2619). AL2 stays
orange though Personal Inputs shares it (D2738). AL5 stays green (D2736). No colour-blind switch, and colour-blind
reading is not a test of this look (D2735).

### 1.5 What does not change

- The day's own version tag ("ORIG", "AL6") at the head of the day, the tag in the Signed line, the plans menu's list
  of versions, "Publish AL7", "Waiting to go out as AL7" at the head of the pending list, the Amendments box and the
  day details panel: these name a version, they are not marks on a changed thing, so they keep the "ALn" words and
  simply take the new colours. **This is the agent's reading** of "no ALn words" in D2619, taken from the try-out he
  picked (which left them as they are) and the study's point 4. It goes to him **before** the build, on the questions
  page's "told, say if wrong" list (D2611), not after.
- The ORIG seal (D110, D111), "Not yet signed / Not yet published" (D97), the "OG" tag on a draft day (D172), the
  pending count and list, undo, every bell line, every toast, the CSV and the printed PDF (a plain table that has
  never carried marks).

### 1.6 Earlier rulings this look changes (later wins, D90; told to him, not asked)

| Followed | Set aside, in part | What changes |
|---|---|---|
| D2619, D2737 (26 Nov 26) | D92, D93 (24 Sep 26) | "marked by its ALn tag alone, solid out, hollow waiting": the tag becomes a number or a small plain mark. "Never a ring" stands. |
| D2619 (26 Nov 26) | `[AMEND-SMALL-SEEN]` 4 (28 Sep 26) | "the tag sits on its own line under a time": there is no tag any more. |
| D2619 (26 Nov 26) | D362 (29 Sep 26) | "AL8 and later share AL7's orange, the tag's number telling them apart": they now share pink, and words carry no number. Only a puck's number, the "Changed in" line and the hover words tell AL7 from AL8. |
| D2619 (26 Nov 26) | D1784 (8 Nov 26), the board half | "its name box outlined dotted on the board": see question 6. |
| D2619 (26 Nov 26), as the try-out drew View-only Sched | the August rule that View-only Sched's working draft shows no mark on changed words (`ui-contracts.md`, §Amendment marks on screen) | a waiting change's words are coloured and dotted there too, as on Edit Schedule. **The agent's reading**; on the "told, say if wrong" list. |

### 1.7 Questions for him

Seven cards, in the order to put them (most blocking first). Each goes on one questions page with a picture of the
real app beside it, its number on the card (D853, D2439, D2920). None is decided here. The cards' final words, in his
approved short shape, are in the revision's report; this section is the builder's and the readers' version.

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
the box's own underline cannot reach. Design lesson 171 records D2977. The desk question put with both drawn: A, the
corner mark on the empty "+ ADD" box (`img/rm-desk-*-b*`, `stage-removal.mjs` with `DESK=corner`); B, the line inside it.
**Round 3, 30 Nov 26 — "all as recommended", every question now answered:** the desk A (D2980: a man taken off a desk
leaves the puck's corner mark on its empty "+ ADD" box — hollow number, number, then the dot — never a line; answers
D2975's open point; READING, OPEN, not asked: a crowd and a sim seat the same — put to him with the red team's
questions); Q6 A (D2981: a waiting request on the board wears the line under its words, never today's dotted box, its
box keeping its colours); the four lines (D2982: an amendment with nothing to mark still listed on the "Changed in" line;
the day's and Signed line's tags and "Publish ALn" keep their words in the new colours; AL7 on share pink, told apart by
a puck's number and the key; View-only Sched's working copy marks waiting changes as Edit Schedule does).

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

**Q1. Looking back at an older version** (was Q3). A scheduler on Edit Schedule or the Scheduler Board looks at
Monday, now at AL6, as it went out at AL3. Members cannot do this: View-only Sched's picker offers only the newest
version as issued, or the working copy. Today that look shows AL1 to AL3's marks with their tags.
*Not settled:* which amendment gets the solid line in that look. D2618 says "the day's newest published AL".
*Recommend:* the version being looked at (AL3) is the newest on that face, so AL3's changes are lined and AL1, AL2 are
colour only; the "Changed in" line lists AL1 to AL3. It then reads exactly as the day did when AL3 was current.
*The other choice:* no line at all in a look back.
*Waits on it:* step 2. The look already swaps in that version's own book of marks and knows which version it is, so
the recommended answer is the natural one to build; the other is one condition more.

**Q2. The newest amendment left no mark** (was Q4, first half). AL3 only removed a row (a cancelled wave), or only
changed what the day earns in OIL, or only a warning. No word or puck wears AL3's colour (a removed row leaves no
mark, by D91 and the contract).
*Today:* the day's tag says AL3; no cell says AL3; AL2's changes keep their tags.
*Not settled:* do AL2's changes keep their line?
*Recommend:* no. AL2 is no longer the newest, so its changes are colour only and nothing on the day is lined.
*Waits on it:* step 2. The try-out's own script gets this wrong (it takes "newest" from the marks on screen and
would line AL2); the build must not copy that.

**Q3. Does "Changed in" name an amendment that left no mark?** (was Q4, second half; the recommendation changed.)
Same day as Q2.
*Recommend:* yes: "Changed in AL1 AL2 AL3", AL3 drawn as the newest. The reader then sees that AL3 changed the day
though nothing wears its colour, and why nothing else is lined. The list comes from the day's versions, the same
source as the line rule.
*The other choice (the first planner's):* list only amendments with a mark showing, the line being a key to colours.
*Waits on it:* step 5 only.

**Q4. An older amendment's mark on a puck: the small dot** (was Q2). He picked "a plain tab on older ones", then
corrected it: the tab was wider than the newest's number and pulled the eye (D2737). The try-out was redrawn with a
5px dot inside the corner. The page's still pictures still show the old wide tab; there is no record that he has
seen the dot.
*Recommend:* the dot, as the try-out now draws it.
*Waits on it:* the puck step (step 4). The rest can be built.

**Q5. A changed remark or area that is now empty** (narrowed). A scheduler clears a flight remark or an area on a
published day. In the new look a line under no words draws nothing, so the change would be invisible on the row.
*Today, seen in the running app (chat 221; the cleared area not pictured):* a cleared remark that waits shows a dotted
line under Edit Schedule's grey "Remarks" hint; once out, View-only Sched shows a lone "ALn" tag with no words. A
cleared area: from reading the style rules only, a dotted box.
*No longer part of this question:* an emptied time. The missing-time rule (live) outlines it and keeps the dotted
waiting line inside the outline; a day cannot go out with it, so it is never "out".
*Recommend:* a short line of its kind where the words were (dotted waiting, solid if newest, nothing once older).
To be drawn for him first (D1625).
*Waits on it:* part of step 3; the rest of step 3 can be built.

**Q6. A request filed after publishing, on its Unavailable row, on the Scheduler Board.** D1784: on the week its
name is underlined dotted in the amendment's colour; on the board its name box (the coloured type pill) is outlined
dotted. The try-out never drew this row in the new look.
*Recommend:* the week: unchanged (already colour and a dotted line). The board: the pill keeps its own colours and
gets the dotted line inside its foot like every other box, in place of the dotted outline. To be drawn first.
*Waits on it:* one rule in step 3.

**Q7. A wave's Traffic lines changed on a published day** (the Traffic half of [AL-MARK-GAPS]). Counted and listed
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

**Told to him on the questions page, "say if wrong", before the build (D2611):** the two readings in 1.5 and 1.6
(version tags keep their words; View-only Sched's working draft shows waiting words dotted in colour); AL7 and every
later amendment are the same pink on words; the typed sim crew name is fixed with the build; the colours are
confirmed at the build's look.

**Told to him with the build, not asked:** D2735's note that admins and ground crew were not checked for colour
vision; the Legend fold gets no amendment line (the "Changed in" line is the key, D2619); the missing-time outline
beside the marks, as built.

## 2. The roll-call: every place the app draws an amendment mark, tag or version label

Found by searching `main` for `data-alc`, `data-aln`, `data-alp`, `--alc`, `alColor`, `verchip`, `verLabel`,
`alAttr(` and `unavPendAtt`. Re-checked 29 Nov 26: `alAttr(` is called 28 times in code (the week's `html.ts` 8, the
board's `board.ts` 12 and `board-html.ts` 8); `histbubble.ts` and `peek.ts` only name it in comments. "New look" =
colour, the line by D2618, no words.

### 2.1 Marks on changed things

| # | Place | Drawn by | Today | Verdict for the new look |
|---|---|---|---|---|
| 1 | Edit Schedule: every typed text (programme name, times, labels, block labels, wave labels, callsign, mission, R/B/TO/LD, duty and sim times, ground rows, remarks, notes) | `ted()` → `alAttr` (`html.ts`) | out: underline + trailing "ALn" (under a time); waiting: dotted underline | HAS IT: new look |
| 2 | Edit Schedule: area, area time, in-time line, remark cell (stores) | `.areacell .timecell .intimes .rmkcell` + `alAttr` | coloured box + "ALn" | HAS IT: new look; stores chips coloured instead of the cell |
| 3 | Edit Schedule: pucks in flying, sim, duty, programme and ground seats | `slotCell`, `.seat` + `alAttr` | "ALn" tag, solid / hollow | HAS IT: number or small mark |
| 4 | Edit Schedule: an emptied cockpit seat once issued (D91) | `.seat[data-alc]::after` on an empty seat | "ALn" badge on the empty place | HAS IT: number or small mark; MISSING from the try-out, add to the drawing check |
| 5 | Edit Schedule: Unavailable row's name (a request waiting) | `unavPendAtt` (`html.ts` 2296, 2427) | dotted underline, colour | HAS IT while waiting; MUST NOT once out, because D1784 says "until the day's next amendment goes out" and the app never marks it after |
| 6 | Edit Schedule: block notes / scheduler notes | `alAttr` on the note (`html.ts` 856) | underline + "ALn" | HAS IT: new look |
| 7 | View-only Sched, issued face | same builders inside the snapshot swap | published marks only | HAS IT: published marks, newest lined; MUST NOT show waiting marks, because the issued face is the document as it went out |
| 8 | View-only Sched, working-draft face (the day head's picker) | same builders | waiting: a hollow tag on a puck, a neutral dashed box on an area / remark cell, **no mark on changed words** | HAS IT: waiting marks dotted in the amendment's colour, number hollow, as the try-out he picked drew this screen. A change on this face: a reading, told to him first (1.6) |
| 9 | A look at an older version (the eye in Edit Schedule's plans menu; the board's preview strip). Schedulers only: View-only Sched's picker offers no older version | `withDaySnap` swap: installs that version's own marks, empties the waiting ones, and names the version | that version's marks | HAS IT: per Q1 |
| 10 | A look at a parked plan (an alternate draft) | `withDaySnap` on a plan: the plan's snapshot carries an **empty** book of marks, and the waiting ones are emptied | no mark at all | MUST NOT, because a plan is a working alternative, not a document; a test holds "no mark of either kind" |
| 11 | Scheduler Board: every box (callsign, mission, rally, times, remarks, notes, day notes, programme and duty times) | `boxHTML` + `alAttr` (`board.ts`, `board-html.ts`) | coloured outline, solid / dotted | HAS IT: colour + line inside the box, no outline |
| 12 | Scheduler Board: area, area time, in-time line, remark cell | as 2 | box + "ALn" | HAS IT: as 2 |
| 13 | Scheduler Board: pucks and empty seats | `.seat` + `alAttr` | "ALn" tag | HAS IT: as 3 and 4 |
| 14 | Scheduler Board: Unavailable row's type pill | `unavPendAtt` (`board-html.ts` 742) | dotted outline (D1784) | HAS IT: per Q6 |
| 15 | Scheduler Board in OIL mode | `!oilModeOn(di)` guard | no Unavailable waiting mark | MUST NOT, because OIL mode already hides it today and this job changes no rule |
| 16 | A puck that also wears the OIL count chip | `.seat:has(> .oilcount)…::after` (`20-changes-quals.css` 152) | the tag moves to the other corner | HAS IT: the number and the small mark must move the same way |
| 17 | A puck being dragged (the lifted copy) | `11-drag.css` 105, veil note on `.seat[data-alc]::after` | the tag must not swallow the veil | HAS IT: re-check with the new mark |
| 18 | History's hover bubble and "help" cursor on a marked thing | `histbubble.ts`, `.hist-on [data-alc]` (`10-board-history.css` 466) | title words, cursor | HAS IT: unchanged; the hover words keep "AL" (not a mark) |
| 19 | The flash when a change lands on a published day | `interactions.ts` 260, `alColor(nextSeq)` | a ring in the next AL's colour | HAS IT: takes the new colour by itself |
| 20 | Next week's peek day beside the week | `peek.ts` (calls no mark builder) | deliberately no marks (this week's keys would paint it) | MUST NOT, because the peek is another week's day and its marks would be this week's |
| 21 | A draft day, any surface | `alAttr` returns nothing | none | MUST NOT, because nothing has been issued (owner, 25 Aug 26) |
| 22 | The "OG" tag (a change new to you, draft day) | `data-og` | hollow "OG" | MUST NOT change, because it is not an amendment mark (D172) |
| 23 | ALL AVAIL / ALL window: a crowd changed on a published day | not built ([ALL-AVAIL-WINDOW-FLAGS], D2333, narrowed by D2429, D2430: every change tags the puck; a man who left stays crossed out with the tag) | nothing | MISSING, and stays so here: its own job; its drawing must use this puck mark |
| 24 | A wave's changed Traffic lines | `Modals.tsx` 118 files the change under the wave's traffic key; the "Traffic" button (`html.ts` 1948, `board.ts` 192) reads no mark | nothing | MISSING: [AL-MARK-GAPS], per Q7 |
| 25 | The outside squadron's typed sim crew name | the week: `html.ts` 2148 (a sim row with no pucks draws its typed name as plain text); the board: `board-html.ts` 568. Neither asks for a mark. The same plain-text shape draws a Ground Programme row's typed name (`html.ts` 2472, `board-html.ts` 608): builder to check whether that one is unmarked too | nothing | MISSING: [AL-MARK-GAPS]; fixed in step 7 with the ordinary mark for a name. The key the change is filed under was not found by reading; the builder reads it off the pending list |
| 26 | A removed row; a man taken off a desk, crowd or sim seat | nothing left to mark | none (D91, reversed by D2975) | MISSING, since his D2975 (30 Nov 26): the emptied place keeps a mark — dotted waiting, solid newest, then the older dot; an emptied cockpit seat the puck's corner mark; a desk the corner mark on its empty "+ ADD" box, never a line (D2980). A crowd and a sim seat: the builder lists how each draws its emptied place; the corner mark there too is a reading, open and not yet asked (D2980's row), to put to him with the red team's questions |
| 27 | An empty time box the missing-time rule outlines ([END-TIME-GUARD], live) | `timegap-paint.ts` puts the classes on; `04-pucks-sections.css` 568 to 577 | grey or red outline; on the week a waiting change keeps its dotted line inside it; on the board the dotted amendment box sits with it | HAS IT: outline outermost and unchanged; the waiting line inside it in the amendment's colour; on the board the line inside the box's foot. MUST NOT touch the outline's own rules |

### 2.2 The key and the version labels

| # | Place | Drawn by | Today | Verdict |
|---|---|---|---|---|
| 28 | "Changed in" line, Edit Schedule | new, after `signedLineHTML` (`html.ts` 368, called at 1859) | absent | MISSING: build it |
| 29 | "Changed in" line, View-only Sched | new | absent | MISSING: build it (published only on the issued face) |
| 30 | "Changed in" line, Scheduler Board | new, in the board's sign strip (`board.ts` 453) and its preview strip | absent | MISSING: build it |
| 31 | Day's version tag (day head on the week, the board's strip) | `verTagHTML` / `verChipHTML` (`html.ts` 336, 354; `03-week.css` 405) | "AL6" on its colour | HAS IT: words stay (1.5), new colour; dark letters must still read on all seven |
| 32 | Signed line's tag | `signedLineHTML` | same chip | HAS IT: as 31 |
| 33 | Version picker ("AL6 — as issued", `html.ts` 429), plans menu's version list (`board.ts` 1929) | plain words | plain words | MUST NOT change, because they are words, not colour |
| 34 | Preview bar and the dashed edge round a day being looked at | `.dprev-bar`, `.day.preview` (`html.ts` 1818, `SchedBoard.tsx` 506, `03-week.css` 520 to 524) | that AL's colour | HAS IT: new colour by itself |
| 35 | Pending list's head "Waiting to go out as [AL7]" | `pendlist.ts` 678 | chip in next colour | HAS IT: new colour; words stay |
| 36 | Changes window's "To go out" tab and published head | `.cw-out .pl-head .verchip` | chip | HAS IT: as 35 |
| 37 | Amendments box (desktop only) tags | `ALPanel.tsx` 74 `.al-tag` (`08-windows-tools.css` 474) | "AL2 Mon · 3 items" outlined in colour | HAS IT: new colour; words stay. Check the generic text rule does not also underline it |
| 38 | Day details panel (the ⓘ) list of amendments | `.dip-al` (`html.ts` 2631) | "AL2 3 items" in colour | HAS IT: as 37 |
| 39 | "Publish AL7" buttons, Unpublish titles, toasts ("Published AL2 · 3 items"), the refusal "… AL1 was not published." (D2863), bell and history lines | plain words | words | MUST NOT change, because they are sentences naming a version |
| 40 | CSV export, printed PDF | `export.ts`, `printpdf.ts` ("Published — AL2") | a text table, no marks | MUST NOT, because the print is built from rows and has never carried marks (the study's "print keeps the small words" does not apply: there are none) |
| 41 | The Legend fold; the Logic and Help pages | `legendHTML` | no amendment line | MUST NOT, because the "Changed in" line is the key (D2619); adding one is not asked |
| 42 | Insights, OIL tracker, Leave War, Inputs pages, Tracker | — | no amendment marks | MUST NOT, because none draws the schedule's changed items |

## 3. Files and order

Each step: its failing tests first, then the change, then those tests and the touched suites green, then
`npm run build` for the type check (`tsc --noEmit` reports nothing here). One branch, one pull request, opened once
step 5 is built. Opus builds every step (D2964); the Fable checkpoints are named where they fall.

**Step 0. Before any code** (host). His answers to Q1, Q2 and Q4 at least (Q3 before step 5); the drawings for Q5,
Q6, Q7 put to him; the "told, say if wrong" list on the same page. Open `raptor-port/docs/design-practices.md` head,
§0, §4, §6, §9; `scheduler.md`, `design.md`; `performance.md` Part 1; `ui-contracts.md` §Amendment marks on screen.
Take the next free ruling numbers only after checking every open branch (the multi-squadron branches hold ranges).

**Step 1. The seven colours.** `src/engine/publish.ts` (`AL_COLORS` at 1183, its comment) and
`src/ui/scheduler/04-pucks-sections.css` (the eight `--alc` rules at 604 to 611, the catch-all becomes pink). Nothing
else. Smallest step; after it every tag and mark wears the new colours in the old shapes.

**Step 2. Which marks are "older".** The only logic in the job, and the high-risk part.
- **Fable checkpoint, before the code (D2964):** a fresh Fable helper writes the rule as a short table from his
  answers to Q1 and Q2: for each face (the working copy, the issued face, a look at a version, a look at a plan, a
  draft day) which amendment counts as newest, and what an Unpublish does to it. The step's tests are written from
  that table. **And after:** a different fresh Fable helper checks the step's finished change against the table
  before step 3 starts.
- What is needed: every published mark knows whether it belongs to the newest published amendment *of the version on
  screen* for its day. Recommended shape: `alAttr` adds one more attribute to an older published mark (say
  `data-alo="1"`), and the stylesheet does the rest. Nothing is stored; no saved data changes.
- "Newest" comes from the version, never from the marks present (Q2): the live working copy and the issued face use
  the day's current version; a look uses the version looked at (Q1, if he agrees), which the swap already names.
  After an Unpublish the previous amendment is the newest again, by itself.
- Constraints the readers will hold it to: `alAttr` runs thousands of times a paint, so no walk of the amendment list
  per cell (one value per day per paint, however the builder carries it); a week with no amendments must emit
  byte-identical HTML (the parity and html gates), so the "nothing is marked anywhere" short-circuit stays first;
  `publish.ts` is in `src/engine/`, so the change there is this behaviour only, in the file's own style.
- Files: `src/engine/publish.ts` (`alAttr`, 1363), `src/ui/html.ts` (`withDaySnap`, 132, or the day renderers, to say
  which version is on screen), `src/ui/board.ts` / `board-html.ts` only if the board draws a look outside the swap.

**Step 3. Words: colour and the line.** Mostly `04-pucks-sections.css` (612 to 712). Port the try-out's
`src/looks.css` rules for look C into the app's own rules, without `!important` and without the `alx-` classes: text
takes the colour; underline 1px at offset 0, solid / dotted, not on an older mark; the trailing "ALn" `::after`
rules, the under-a-time rule and the cell outlines go; the board's boxes get the inside line; stores chips; the
emptied-place rule per Q5; the Unavailable pill per Q6; View-only Sched's working draft takes the waiting rules too
(roll-call 8: today's rules are scoped to Edit Schedule and the board by id). Also read, and change only if the new
rules catch them: `03-week.css` (the version chip, 405; the look's bar and edge, 520 to 524), `08-windows-tools.css`
474 (the Amendments box tag), `10-board-history.css` 466, `11-drag.css` 105, `20-changes-quals.css` 143 to 152. The
missing-time rules (`04-pucks-sections.css` 568 to 577) are left alone except the one line that places the waiting
mark inside an empty box (575), which must still hold with the new line. The old comments that told the story move
to the commit message; the measured facts go into `ui-contracts.md`.

**Step 4. Pucks: the number and the small mark.** Same stylesheet: `.seat[data-alc]::after` (number, or the small
mark when older), `.seat[data-aln]::after` (hollow dotted number), the OIL-count offset rule, the drag veil.

**Step 5. The "Changed in" line.** A new small builder beside `signedLineHTML` in `src/ui/html.ts`, called where the
Signed line is called (the week's day head on both pages, `board.ts`'s sign strip and its preview strip). What it
lists follows his answer to Q3 (every amendment out on the face being drawn, or only those with a mark showing).
Styles in `03-week.css` beside `.signedln` (wraps on a phone; names never break mid-word). A screen reader gets
"Changes on this day: AL1, AL2, AL7 waiting".

**Step 6. The other tags.** No code expected: check 31 to 38 of the roll-call in the running build, fix only what the
generic rules now catch by accident (the Amendments box and the day details panel are plain spans with `data-alc`).

**Step 7. [AL-MARK-GAPS].** The typed sim crew name (week and board) reads `alAttr` for its key: built without
waiting, a fault fix in the ordinary look. The Traffic button (week and board) only if he says yes to Q7 and has
seen the drawing.

**Step 8. Records, in the same pull request.** `ui-contracts.md` §Amendment marks on screen rewritten as built;
`scheduler.md` lines for D92/D93, D2618, D2619 and D362 (its line still says "AL7's orange") rewritten "as built",
D1784's if Q6 changes it; the full rows of D92, D93, D362, D1784 marked narrowed; his answers recorded as rulings the
moment he gives them, before the work they imply; `design-practices.md` §4's table row "An AL tag's colour";
`feature-impact.md` Publishing / AL row; `file-map.md` (a row for the try-out folder; new test files);
`OUTSTANDING.md` both items; walk ledger; evidence sheet. A change inside `src` trims no document (D29).

### Tests to write first (each must fail before its step)

| Step | Test | Fails today because |
|---|---|---|
| 1 | `publish.test.ts`: `alColor(1..7)` are his seven, `alColor(8)` and `alColor(12)` are pink | old colours |
| 1 | new: the stylesheet's eight `--alc` rules equal `AL_COLORS` (read the CSS file, as `amendretest.test.tsx` already does) | no such test; the two lists are kept in step by a comment only |
| 1 | `publish.test.ts`: dark letters on each colour ≥ 4.5 (exists; must still pass) | passes; guard |
| 2 | unit (new file beside `amendbatch.test.tsx`): Monday ORIG → AL1 (a time) → AL2 (a name) → a remark waiting: AL1's mark is older, AL2's is not, the waiting one is neither | no older flag |
| 2 | …AL3 removes a row only: AL2's mark is now older; nothing on the day is "newest" (Q2) | — |
| 2 | …Unpublish AL3: AL2's mark is newest again | — |
| 2 | …a look at AL1 while the day is at AL3: AL1's mark is not older (Q1) | — |
| 2 | …a look at a parked plan: no mark of either kind | passes today; guard |
| 2 | …Tuesday at AL1 is untouched by Monday reaching AL3 | — |
| 2 | …the same cell changed in AL1 and again in AL3 wears AL3 only | passes today; guard |
| 2 | a week with no amendments: week and board HTML byte-identical to before (existing parity / html gates) | guard |
| 3 | `amendretest.test.tsx` (rules read from the CSS): no rule draws `'AL' attr(data-alc)` on a text mark; no outline in `--alc` on area, time, remark, in-time cells or board boxes; the line rules exclude an older mark | old rules present |
| 3 | browser test (new `e2e/al-look.spec.ts`, 402 and 1536, week, view page, board): a changed time, name, area, remark has the AL's text colour; underline solid / dotted / none by age; `::after` content is none; a marked row is exactly as tall as the same row unmarked | old look |
| 3 | browser test: the try-out's clearance measure ported (`mock/…/src/measure.js`): ≥ 2px under every line, none cut | no line there today / different offset |
| 3 | browser test: an emptied marked remark still shows a mark (Q5) | invisible while waiting |
| 3 | browser test: an emptied time on a published day keeps its outline, same size as before, with the waiting line inside (roll-call 27) | guard for the live missing-time rule |
| 3 | browser test: View-only Sched's working draft shows a waiting word coloured and dotted; its issued face shows none | no mark there today |
| 4 | browser test: newest and waiting puck: `::after` content is the bare number; older: no content, box smaller in width and height than the number's; puck edge styles untouched | "AL3" |
| 5 | unit: the key's HTML for the staged Monday; none on a draft day; none with nothing changed; "waiting" entry; after the Signed line on the week, the view page and the board; per Q3 | absent |
| 5 | browser test: at 402 the line wraps inside the day, no sideways scroll | absent |
| 7 | unit: a changed typed sim crew emits the mark attributes on a published day, none on a draft; the same for a changed Traffic set if Q7 is yes | none emitted |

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
- Pass unchanged, and must: `html.test.ts` (the version tag cases), `planselector.test.tsx`, `pubsweep.test.tsx`,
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
| 3 | Saved data | NO, on condition: "older" is worked out at draw time and nothing new is stored. If the builder stores anything, YES |
| 4 | A shared drawer | **YES**: `alAttr` feeds 28 call sites; the rules style every surface |
| 5 | A new gesture or mode | NO: nothing new to press |
| 6 | A new surface | **YES**: the "Changed in" line, a new kind of row on three screens |
| 7 | Roles | NO: who sees which face is unchanged; proved by the walk on a member's View-only Sched |
| 8 | The warning list | NO: no warning, ring or flag is touched; proved by "the puck's edge is untouched" and "the missing-time outline is untouched" |

Question 2 alone makes it FULL, as the backlog line says. Order: build → pull request → roll-call (section 2, re-read
against the built code) and door check (none: no new gesture) → sizing step → walk → fix → the reads → fix →
re-walk what the fixes touched → sheet → his look → his "merge live".

Also in a FULL: the case seeded into the demo data. When the study was made the demo week had no amendment at all,
which is why none of this was ever seen in ordinary use (lesson 25); the week was remade on 27 Nov for the
missing-time rule, so check first. Seed one day with an original, two amendments out and one change waiting, if the
demo's rules allow it; otherwise say so on the sheet.

### Walk scenarios — the first planner's list, kept as a seed only

The walk's real lists are designed after the build by Astra and a fresh, blind Fable helper, each blind to the other
and to this list; the host (Opus) combines them and then checks nothing below was lost (D2443, D2964). Opus walks.

Staging: the study's own scripts through the app's real boxes and Publish buttons (`stage.mjs` four amendments,
`stage2.mjs` seven with AL7 waiting), re-run on the build. Each scenario at his iPhone's size (402, WebKit) and a
desktop (1536, Chromium), pictures cropped to the place, plus one desktop pass in a browser started at 125%.

1. The busy Monday, AL6 out and AL7 waiting, on Edit Schedule, View-only Sched (member signed in) and the Scheduler
   Board: only AL6 solid-lined and AL7 dotted; AL1 to AL5 colour only; no "ALn" word on any changed thing.
2. Publish AL7 while watching one AL6 time: its line goes, its colour stays; AL7's dotted lines turn solid; the
   "Changed in" line updates; the number on AL6 pucks becomes the small mark. No reload.
3. Reload, sign out and in, change week and come back: identical.
4. Unpublish AL7: AL6 is lined again, AL7's changes are dotted and waiting again, numbers hollow.
5. Undo the publish (the top bar's Undo) and Redo it: same as 4 then 2.
6. A day whose newest amendment only removed a row (Q2): nothing lined; the key per his answer to Q3.
7. A day whose newest amendment only changed what the day earns in OIL (an OIL switch): same.
8. One cell changed in AL2, changed again and waiting: dotted, AL-next colour, no trace of AL2; then typed back to the
   published value: no mark, nothing pending (D98).
9. Look at AL3 with the eye from Edit Schedule and from the board, while the day is at AL6 (Q1); come back to the
   live copy: marks return to AL6-newest. On View-only Sched: the picker's two choices only, the issued face with no
   waiting mark, the working draft with them.
10. "Load onto working copy" of an older version: everything waiting, per D98, and the marks say so.
11. A look at a parked plan on a draft day: no mark. A plan brought out on a published day, if the app offers it
    there: its differences read as ordinary waiting changes, no stray lines.
12. Two days side by side on a desktop: Monday at AL6, Tuesday at AL1, Wednesday draft. Tuesday's AL1 is lined;
    Monday's AL1 is not; Wednesday has no mark and no "Changed in" line. The peek day beside the week has none.
13. AL8 and AL9 on one day: both pink; the number on a puck reads 8 / 9; a two-figure number (AL10) fits the corner
    on a lone puck and beside the OIL count chip.
14. Pucks: newest, waiting, older, on a pilot, a WSO and a white ground-crew puck; with a red, amber and grey
    warning ring, a dashed late ring and a dotted crew-rest ring; with the OIL edge and the OIL count; an emptied
    cockpit seat after it went out (D91). The edge is never covered; the older mark is the quietest thing there.
15. Drag a marked puck, slowly and quickly, and drop it back: the lifted copy, the veil and the landing mark draw
    right; the corner mark is not smeared (lessons 2, 20).
16. Narrow boxes: a changed take-off over a changed landing; a duty's start beside its people; R / B on a phone.
    Nothing cut, nothing touching, row heights equal to an unmarked row (measured, not judged by eye: lesson 9).
17. A remark over stores chips with both changed in different amendments; a store pressed and waiting.
18. Emptied things: a remark and an area, on the week and the board, waiting and after going out (Q5). An emptied
    time on a row with people, on a published day: grey outline, the waiting line inside it; press Publish AL and
    be refused: the outline turns red, the line stays; type the time back: both go (D2853, D2865).
19. A request filed after publishing: its Unavailable row on the week and the board (Q6), in and out of OIL mode;
    a request for several people; then accepted onto the Ground Programme; then the amendment published (the
    Unavailable mark goes, D1784).
20. A crowd row (ALL AVAIL) where one man is added and one taken off on a published day (D113, D736): one number on
    the added man only.
21. Type in a box that wears a published mark: while typing, after leaving it, after an invalid time is refused.
22. The "Changed in" line: one amendment; seven; waiting only (ORIG + changes); on a phone where it wraps; under a
    Signed line with long names; on the board's strip with the panel dragged narrow; with the keyboard open on a
    phone (it must not push the day's controls off); beside "N items missing a time" in the sign-off line.
23. Every tag that keeps its words (roll-call 31 to 38): new colours, readable letters, no stray underline.
24. Hover and history: hover words on a newest, an older and a waiting mark; the History bubble; "N pending" opens
    the list and a tap lands on the marked place.
25. The plain-user round (D1557): publish a day, change three things, sign, publish AL1, read it as a member on a
    phone, export the CSV and the PDF (no marks, label right: lesson 18 is why the PDF is opened, not assumed).
26. Break tests, one per surface: remove the older rule (every AL lined), remove the colour for AL7+, put a tag's
    words back: each must turn a named test red.
27. His own devices: the look on his iPhone is his (Apple's font; a 1px line at offset 0 and a 5px dot are exactly
    the things a real phone may draw differently: lessons 6, 21, 22). Ask him for that look in particular.
28. The typed sim crew name changed on a published day, week and board: marked like any name. The Traffic button
    if Q7 is yes.

### Readers (D2964)

- **This plan:** revised by a fresh Fable helper (done, 29 Nov 26); red-teamed by Astra and a fresh, blind Opus.
- **Step 2, the high-risk step:** a fresh Fable helper decides the rule table before the code and a different one
  checks the finished step (section 3, step 2).
- **Scenario design:** Astra and a fresh, blind Fable helper, each blind to the other and to the seed list above,
  combined by the host (D2443).
- **Finished code, each blind, same brief:** Astra; a fresh Opus that did not build it; a fresh Fable helper. The
  brief asks for absences against the roll-call, the hot-path cost, the parity guarantee, "newest from the version,
  not from the marks", and the missing-time outline left whole. It carries the D56 exclusion and D785 (no non-admin
  scheduler).
- No security read: no sign-in, permission or what one person sees of another changes.
- **The words:** the only new words are "Changed in" and "waiting" (his ruling's own) and the screen-reader
  sentence; Opus drafts, a fresh Fable helper checks that one sentence (D2441).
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
  size, letter style and entries; the board box's inside line. Every difference over about 2px or any colour
  difference is listed with marked pictures side by side.
- Run as each of steps 3, 4, 5 is built and after every fix; red until each difference is fixed or he rules to keep
  it. Known differences to name to him, not hide: the "newest" rule where the try-out's script is wrong (Q2);
  anything his answers to Q3 to Q6 change; the missing-time outline, grey before a refused press where the try-out
  drew it red throughout.

## 5. Risks and knock-on effects

1. **"Newest" worked out from the wrong thing.** First step: AL2 lined on a day at AL3. Second: a reader takes old
   changes for the latest and misses that AL3 removed a row. Third: on a look at an old version the page reads
   differently from how that version read on its day. Guard: the Fable checkpoints, step 2's tests, scenarios 6, 7, 9.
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
5. **Colour that already means something.** Orange words in Personal Inputs, green times beside Duties' green
   labels, azure beside the waves' cyan, pink beside warning red and beside the red missing-time outline: he was
   told and ruled to keep them (D2736, D2738). Knock-on: once such a change is no longer the newest it has colour
   only, so in those sections an older change can pass unseen. Accepted by ruling; the walk pictures those exact
   spots so he sees it once more in the build. (Personal Inputs is to become "To review", D2883, not built: the
   orange section stays for now.)
6. **Marks that vanish with the outline.** An emptied cell (Q5) and any marked thing that is a container rather than
   words (the in-time strip, a remark cell with only chips) had a box and now rely on text. Guard: test in step 3,
   scenario 17, 18.
7. **Accidental catches by the generic rule.** Any span with `data-alc` now takes the colour and maybe a line: the
   Amendments box tags, the day details list, the key's own entries, the pending list's chip. Guard: step 6.
8. **The puck corner is crowded.** Number or small mark, the "OG" tag, the OIL count, the role chip, the new-to-you
   dot, the drag veil all use that corner. A two-figure number is wider. Guard: scenarios 13, 14, 15;
   `og-tag-count.spec.ts`.
9. **AL7 and later look alike.** Two pink amendments on one day cannot be told apart on words (1.6). On a long day
   this is the commonest "which amendment was this?" question; the hover words and the key answer it on a desktop,
   only the key on a phone.
10. **A phone has no hover.** With the words gone, a phone reader learns which amendment an older colour means only
    from the "Changed in" line. If that line is scrolled out of view the colour is unexplained. Not a fault under
    his ruling; say it at his look.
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
13. **A reading left in the code.** Three readings are in this plan (1.5: version labels keep their words; 1.6:
    View-only Sched's working draft shows waiting words marked; Q1 until he answers). Each is put to him before the
    build, and none goes into a code comment as if it were his rule (lesson 32, D2611).

## 6. Rough sizes

| Step | Hours (agent) |
|---|---|
| 0. The questions page with seven pictures, three small drawings (Q5, Q6, Q7), re-stage and re-capture | 3.5, plus his time |
| 1. Colours | 1 |
| 2. "Older" marks, with its two Fable checkpoints | 3.5 |
| 3. Words: colour and line (the view page's working draft and the missing-time meeting included) | 4 |
| 4. Pucks | 1.5 |
| 5. "Changed in" line | 2.5 |
| 6. Other tags | 1 |
| 7. [AL-MARK-GAPS]: the typed name 1; the Traffic button, if yes, 1 | 1 to 2 |
| 8. Records | 1.5 |
| Drawing-check spec and its runs | 2 |
| Rewriting the pinned tests | 2 (inside the steps above where they fall) |
| **Build** | **about 21 to 23** |
| FULL check: scenario design 1, sizing and walk scripts 2, walk 3 to 4, three reads 1.5, fixes and re-walk 2 to 3, sheet 1 | **about 11 to 13** |
| **Whole job** | **about 32 to 36**, two to three sittings; GitHub's run about 6 minutes each push |

Model (his D2964, for this job only, in place of the risk rule's "high risk: Fable builds"): the job runs in an Opus
chat, high. Opus builds, walks and keeps the records. Fresh Fable helpers, each a new helper: revised this plan;
decide and then check step 2; design the walk's scenarios beside Astra, each blind; take a reader seat in the code
read beside Astra and a fresh Opus; check the one new sentence of words.

## 7. What could not be checked

- Nothing was run, by the first planner or the revision: every statement about today's behaviour is from reading
  the code on `main`, not from the app. The "today" lines of Q5 in particular rest on the style rules alone.
- Whether he has seen the 5px dot (Q4): no record found.
- The key a changed typed sim crew name is filed under (roll-call 25): the drawers are found, the key is not.
- Whether a parked plan can be brought out on a day already published (scenario 11): the view page's notes say
  stored plans are hidden once a day is published; not confirmed for Edit Schedule.
- Whether the demo week now carries an amendment (section 4).
- The try-out on a real iPhone, and AL5 to AL7 beyond the staged busy day, as the study already said.
- Design lessons: 150 is this job's. The numbers after it are no longer held for this branch (151 is another
  job's); a new lesson takes the next free number, checked when it is written.
