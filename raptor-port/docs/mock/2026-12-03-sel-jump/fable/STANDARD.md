# One standard for the day head's controls — View-only Sched and Edit Schedule (his D3079, 3 Dec 26)

**Since 11 Dec 26 (his D3498):** this standard is made shorter, set in fixed places and carried to the Scheduler Board by [DRAFT-COUNT-HANDOVER]'s approved drawings (`raptor-port/docs/mock/2026-12-11-draft-history-button/`), which are followed where the two differ — on a PC, Edit Schedule's "1 pending" sits on the buttons line.

**Model:** Fable 5.2 (`claude-fable-5-2`), the same fresh helper that drew design A (`NOTE.md`). Drawn on the real app (the
preview on port 4891) by `draw-std.mjs`, which moves the page's own parts and saves nothing. No file under
`raptor-port/src` was changed; nothing committed or pushed; no build or test suite run. The design skill was not run.

It starts from design A for View-only (question 23, not yet answered) and folds in the second Fable's third View-only
state (a look at an earlier version) and the third Fable's reviewed words.

## The standard, in five rules

1. **Line 1 is the day, and only the day.** Day name and date at the left. At the right, always in this order: the
   version tag (DRAFT / ORIG / AL2), the count (4 X 4), then — on a desktop — the selector and the ⓘ.
   *Why:* it is the title. It reads the same on both pages, so a person who knows one page knows the other.
2. **The selector and the ⓘ are always the last two things, at the right.** On a desktop they end line 1. On a phone they
   are line 2, at its right, under a right thumb. This is the same place for View-only's version selector and Edit
   Schedule's plans selector. The selector keeps one width whatever it reads, so nothing beside it shifts.
   *Why:* it is the control pressed most, back and forth; it must never move (D3077).
3. **Edit Schedule adds one line of its own: the buttons line.** Templates at the left (Unpublish after it). The one
   "go" button at the right: Publish day, Publish AL3, or — on a look back — Load onto working copy. View-only has no
   buttons, so it has no such line.
   *Why:* each button has a slot that is its own. Publish AL3 appears in an empty slot and pushes nothing. The button
   that sends the schedule out and the one that pulls it back sit at opposite ends, so a second tap after publishing
   can never land on Unpublish.
4. **What is waiting, and which version you are looking at, is said on the "Changed in" line** — the same on both pages.
   A change waiting: "AL3 waiting", then "Not yet signed", then "1 pending". An earlier version on screen: "Replaced by
   AL2", then the way back. On a desktop they follow the words; on a phone they sit at the right, under the selector.
   *Why:* these are facts about the amendments, and that line is where the amendments are listed. Kept out of the head,
   they cannot move anything in it.
5. **A state changes words, never places.** Nothing joins or leaves the head because of what the selector shows or
   whether a change waits. The "Working draft" chip and the two explaining bands go (each named below).

## The pictures (all in `img/`; each has `-desk` and `-phone`)

**View-only Sched**
- `std-view-issued` — "AL2 — as issued".
- `std-view-working` — "Working draft — not issued": the two marks on the "Changed in" line.
- `std-view-earlier` — "AL1 — replaced": "Replaced by AL2" and "Back to AL2" in the same place.

**Edit Schedule**
- `std-edit-published` — published, nothing waiting: Templates, Unpublish; the right slot empty.
- `std-edit-waiting` — a change waiting: Publish AL3 arrives in the right slot; the two marks on the "Changed in" line.
- `std-edit-lookback` — a look back at AL1: the selector reads AL1 with its eye; "Load onto working copy" in the right
  slot; "Replaced by AL2" and "← Back to live copy" on the "Changed in" line.
- `std-edit-armed` — that look, armed: "Keep editing" and "Discard 1 edit & load" in the right slot, the question under
  them in the third Fable's words.
- `std-edit-loaded` — after the load: "AL3 waiting" then "same as AL1" in quiet grey, no dot.
- `std-edit-draft` — Tuesday, never published: DRAFT tag; Templates left, Publish day right.

**Measured on the real app, state against state.** Desktop, both pages: the selector, tag, count, ⓘ, Templates and
Unpublish stay exactly where they are across every state, and so does everything below. (The script reports the plans
selector 1px wider between "published" and "waiting": that is my drawing fixing its width only from the second picture
on, not the design.) Phone, both pages: the whole head is identical across states; the schedule below drops 13px when
the two marks take their short second line.

## What changes from today

**View-only Sched** — as design A (`NOTE.md`): "Not yet signed" and "1 pending" move to the "Changed in" line; the
"Working draft" chip and the dashed band go; on a phone the selector moves to the right. New with this standard: the
earlier-version state, in the same places.

**Edit Schedule**
- The plans selector moves from beside the date to the right end of line 1 (desktop) or the right of line 2 (phone), with
  the ⓘ after it — the place View-only's selector has.
- Templates moves from beside the date to the left of the buttons line. It stays the one accent-blue button.
- Unpublish moves from beside Publish to beside Templates. Publish day / Publish AL3 stays at the right.
- "Not yet signed" leaves the head (it sat beside the tag) and "1 pending" leaves the head, both for the "Changed in"
  line. A day's other counts ("17 changes", "2 new") take the same place — see `std-edit-published`.
- The 4 X 4 count goes back to line 1 beside the tag on a desktop (today it starts the second row).
- On a look back: the band under the Signed line goes. Its two buttons take their standard places; its sentence is
  deleted (below); the working copy's "1 pending" is not shown while an earlier version is on screen.
- Height: the desktop head is two lines, as today. The phone head is always three lines; today it is two or three
  depending on the day.

**Deleted, and what still says each fact** (his to approve, D846):
1. View-only's "Working draft" chip — the selector says it.
2. View-only's band "Viewing Working draft — not issued · the issued schedule is AL2" — the selector; the AL2 tag and
   "Signed AL2".
3. Edit Schedule's look-back sentence "Viewing the issued AL1 — read-only. This is what was sent out; it never changes."
   "Viewing AL1": the selector, with its eye. "Not the current one": "Replaced by AL2". **"Read-only" leaves the screen**
   — the plans menu still says "read-only — look, don't change" under each version when it is picked, and nothing on the
   page can be typed into. If he wants the word kept, it fits as "Replaced by AL2 · read-only".
4. Edit Schedule's "1 pending" during a look back — the count belongs to the working copy, which is not on screen; the
   armed question states it ("Your 1 pending edit will be discarded") at the moment it matters.

## Rulings each change touches (for the host to name to him)

- **D3077** — kept, and widened to Edit Schedule: nothing moves when Publish AL appears or on a look back.
- **D3079** — this is its answer.
- **D171, D338** ("every day heading's count stays the per-day way in") — the count moves from the heading to the
  "Changed in" line, on both pages. Same button, same list.
- **D97** — "Not yet signed" / "Not yet published" keep their words and rule; only their place changes.
- **D2982** — the "Changed in" line gains marks and buttons. It is built as a plain note; a keyboard and a screen
  reader must still reach its buttons.
- **D95, D102** — the Signed line is untouched; both AL chips stay (my answer to "2 AL2 chips" stands).
- **His plans-selector redesign of 15 Sep 26** (Templates and the selector between the date and the tag) and his
  **26 Aug 26** ruling to compress the phone head's buttons — both are re-arranged by this; the phone is one line taller
  on days that had two.
- **D487** — no button changes size, except that the plans selector keeps its "Live working copy" width while it reads
  "AL1". That is a change of size in that one state and needs his word.
- **D1625** — new things a person sees, all drawn here: "Replaced by AL2" on Edit Schedule; the armed question under its
  button instead of in a band.
- **D101, D863** — untouched ("Monday is back to AL1. Viewers still see AL2." still showed after the load).
- **Lesson 77** (a question appears at the control that raised it) — followed: the armed question hangs under the Load
  button. **Lesson 28** (same place on a phone and a desktop) and **lesson 16** (room for the longest value) — followed.
- **The second Fable's rulings list** for the earlier-version look on View-only (15 Aug 26, D2970, D102, D187) applies
  unchanged.

## Words

No word of mine. In the drawings: the third Fable's adjusted question — "Load **AL1** onto your working copy? Your 1
pending edit will be discarded. Viewers still see AL2 until you sign and publish Monday as AL3." — its button "Discard 1
edit & load", and "same as AL1" in grey after "AL3 waiting". "Replaced by AL2", "Back to AL2" and "AL1 — replaced" are the
second Fable's, kept by the third. "← Back to live copy" and "Load onto working copy" are as built. One word is new to
Edit Schedule: "Replaced by AL2" (drawn for View-only before).

**One open word:** on Edit Schedule a scheduler can also look at the *newest* issued version while edits wait. "Replaced
by" would be wrong there. I would show no mark, only the way back; not drawn, his to rule.

## Beside the Scheduler Board's sign strip

Not changed. It would sit well: the strip already draws the tag, the plans selector, the count and the publish buttons
in one row, in an order close to rule 1. The one difference left is that "Not yet signed" and the count would stay in
its strip while the week pages say them on the "Changed in" line; the board has its own "Changed in" line, so it could
follow later.

## Not checked, and risks

- **The two selectors still look different** — View-only's is the phone's or PC's own drop-down, Edit Schedule's is the
  app's white button with a menu. Same place, not yet the same look. Making them one control is a further step.
- **A never-published day with a count** ("3 changes"): the rule puts it after Templates on Edit Schedule's buttons line
  (it has no "Changed in" line). Tuesday showed no count, so this is not drawn. View-only's never-published day is not
  drawn either; it keeps today's head, the drafts picker taking the selector's place.
- **A look back at the Original**, or a day at the Original with a count: there is no "Changed in" line today. The line
  would have to be drawn for the mark and the button alone. Not drawn.
- **A long plan name** (the selector clamps at 150px): by my sums it still fits line 1 on a desktop for "Wednesday" and a
  DRAFT tag, with about 70px spare. Not drawn.
- **The armed question makes the head taller while it is up**, so the lines below move down for that moment. The
  selector, tag and ⓘ do not move. Its sentence takes three lines on his iPhone (`std-edit-armed-phone`).
- **"Load onto working copy" is solid blue as built**, like Templates. The two never show together, but if "Templates is
  the one blue button" is meant strictly, Load needs another look — his call.
- **"Not yet signed" on Edit Schedule now sits two lines above "4 to sign"** in the sign-off box. Two ways of saying
  nearly the same thing, closer together than before. I left both.
- **The hover text** on the armed button still has the old wording (the third Fable's note).
- **One redraw round was used** (the selector's fixed width). `std-edit-published-phone`, `std-edit-loaded-phone` and
  `std-view-earlier-desk` were looked at in the first round only; the second round did not change how they are drawn.

## His idea: press an AL on the "Changed in" line to open that version (3 Dec 26, not yet a ruling)

**Worked example.** Ranger (member, iPhone) is on Monday at AL6, with AL7 waiting. Instead of opening the selector and
picking "AL3 — replaced", he taps the mint "AL3" on the "Changed in" line and the day shows AL3. A tap on "AL7 waiting"
shows the working draft.

Drawn at his iPhone's size, worst case (six amendments out, AL7 waiting, AL3 on screen), by `draw-tags.mjs`:
- `tags-plain-phone` — the line as it looks today, each AL pressable as it stands, the one on screen boxed.
- `tags-buttons-phone` — what it takes for a finger: each AL drawn as a small button.

**What is good about it.** One tap instead of two. The versions are already listed there, in order, in their colours,
so it is where the eye already is. On a desktop, with a mouse, it would work well.

**What goes wrong, point by point:**

- **Finger size.** As the line stands, each AL is 20 wide and 12 tall on his iPhone, 12 apart (measured). Seven of them in
  a row cannot each be hit reliably; a miss opens the neighbour's version. Drawn as buttons a finger can hit (36 by 28
  each), the line becomes two rows of boxes, 76 tall in this worst case against 39 as plain words — more height than the
  band this job just removed, and it stops reading as a colour key and starts reading as a toolbar.
- **The Original is not on the line.** The line lists what *changed*; the Original changed nothing. To reach it by tap it
  must be added ("ORIG", grey), under a heading "Changed in" that is then not true of it. A day at the Original with
  nothing waiting has no line at all, and so no way in.
- **The working draft is not always on the line.** "ALn waiting" shows only when something waits. With nothing waiting
  there is nothing to tap to reach the working draft, so the selector is still needed for it.
- **Showing which one is on screen.** Today the solid underline means "the newest on screen: its changes are the ones
  drawn with a solid line" (D2971, D2982), and on a look back the line stops at the version looked at (D2970). To switch
  by tap the line must list *every* version even while AL3 is on screen. Then AL4 to AL7 are in the key though nothing
  on screen wears their colour (I dimmed them), and "on screen" needs a second sign beside the underline (I boxed it).
  The line now says three things with one row of words: the colour key, the newest, and the one you chose. That is
  the clash he asked about, and I do not see a clean way out of it.
- **How a first-time member would know.** Coloured words after a label read as a legend, not as buttons (lesson 27:
  what can be pressed must look pressable). Either they are drawn as buttons — the tall version — or nobody finds it.
- **The real danger.** The second Fable's one worry was a man reading an old version as the current one. A selector is
  two deliberate taps. A row of small tags under a scrolling thumb can be hit by accident, and the day quietly becomes
  AL3. "Replaced by AL6" would say so, but the slip should not be that easy.
- **Two ways to do one thing.** As a shortcut beside the selector it is not harmful in itself, but both must always agree
  (pick in one, the other shows it), and the line has to carry everything above to support it. Tags *only* is not
  possible: the Original and the no-change working draft have no tag.

**My recommendation, plainly: the selector only.** It reaches every version, including the Original and the working
draft; it is finger-sized already; it stays in one place; and it leaves the "Changed in" line as what it is good at — a
quiet key to the colours, with the waiting marks beside it. Not the tags only (it cannot reach everything). Not both:
the shortcut saves one tap for a thing done now and then, and costs a line that means three things at once or is about
twice as tall.

**If he likes the idea for a desktop**, the fair version is narrow: on a desktop only, a click on an AL of the line
opens that version — a mouse hits a 20 by 12 word easily, the pointer changes over it, and each word is drawn as it is today.
The phone keeps the selector alone. That would be a shortcut that costs nothing on screen; it still needs the line to
list every version during a look back (a change to D2970's rule), so it is his to weigh, and I would leave it out of
this build.

## His idea "A2": on a phone, "Not yet signed" left of the AL2 tag, "1 pending" left of the selector (3 Dec 26, not yet a ruling)

Drawn on View-only Sched by `draw-a2.mjs`, both views each (`-issued`, `-working`):
- `A2-phone-*`, `A2-phone375-*` — the plain case, his iPhone and the narrowest phone.
- `A2-hard-phone-*`, `A2-hard-phone375-*` — "Not yet published" and "12 pending" (words typed in for the picture).
- `A2-badge-phone-*` — the two-squadron count "2 (142) 6 (149)" in place of "4 X 4".

**When both fit it is the best-looking phone head so far** (`A2-phone-working`): two full lines, no empty half-line, no
extra line, and nothing below drops at all. The script confirms nothing moves between the two views in that case.

**The rule a mark must obey:** it may only fill room that is already empty. If it does not fit, it must not push the AL2
tag, the selector or the ⓘ — so it falls back to design A's place, after "AL3 waiting". Drawn that way.

**Measured — the two halves are not equal.**

*"N pending", left of the selector: always fits.* Room 134 on his iPhone, 107 on the narrowest phone; the count is 73
wide, "12 pending" 79. It would fit "999 pending". On Edit Schedule the plans selector is narrower, so there is more room.

*"Not yet signed", on line 1: fits on some days and not on others.* It is 81 wide; "Not yet published" is 97. The room
between the date and the AL2 tag, by day name:

| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| his iPhone (402), the day is today | 111 | 108 | 83 | 100 | 123 | 103 | 114 |
| his iPhone, any other day | 153 | 150 | 125 | 142 | 166 | 145 | 156 |
| narrowest phone (375), today | 84 | 81 | **56** | **73** | 96 | **76** | 87 |
| narrowest phone, any other day | 126 | 123 | 98 | 115 | 139 | 118 | 129 |

- On his iPhone "Not yet signed" fits every day, Wednesday-today by 2px. "Not yet published" does not fit on
  Wednesday-today.
- On the narrowest phone, on today's day, "Not yet signed" misses on Wednesday, Thursday and Saturday and fits Tuesday
  with nothing to spare; "Not yet published" fits none of the seven.
- An ORIG tag is about 17 wider than "AL2", so every figure drops by that on a day still at the Original.
- With the two-squadron count there is room for neither (67) — `A2-badge-phone-working`.

So the mark would sit in the head on Monday and on the line below on Wednesday, and could change place on the same day
when the fourth person signs ("Not yet signed" becomes the wider "Not yet published"). A mark that is in a different
place from day to day is harder to find than one that is always in the same place.

One more thing about that spot: directly left of the tag it reads "Not yet signed **AL2**" — but AL2 *is* signed; it is
the waiting AL3 that is not. Beside "AL3 waiting" it reads true.

**My recommendation, plainly: A, with A2's second half.**
- **Take:** on a phone, "N pending" sits at the left of the selector's line. It always fits, it fills the empty
  half-line, the count stays in the day's heading (so D171 and D338 are left alone on a phone), and it removes the extra
  line: "Not yet signed" then fits beside "AL3 waiting" on the same line, so nothing below drops (`A2-badge-phone-working`
  shows exactly this arrangement). Worst case — the narrowest phone with "Not yet published" — the mark wraps under the
  line and the schedule drops 13px, as in A (`A2-hard-phone375-working`).
- **Do not take:** "Not yet signed" on line 1. It stays after "AL3 waiting", one place on every day and every phone.

**On Edit Schedule and the desktop.**
- *Edit Schedule, phone:* yes, the same — the count left of the plans selector, "Not yet signed" after "AL3 waiting".
- *Desktop, both pages:* no. View-only's one-line head has 51 free between the date and the tag; neither mark fits (73
  and 81). And on a desktop design A already costs nothing: both marks sit on the "Changed in" line beside "AL3 waiting"
  and nothing drops. So the desktop stays as drawn in the standard.
- **That leaves one difference between a phone and a desktop:** the count is beside the selector on a phone and on the
  "Changed in" line on a desktop. It is the price of the phone's tidier head. If he would rather have one place on every
  device (lesson 28), the answer is plain A everywhere and a 13px drop on the phone. Rule 4 of the standard would then
  read, for a phone: "the count sits at the left of the selector's line".

Not drawn: the recommended mix on its own in the plain case (the badge picture stands in for it), and the mix on Edit
Schedule's phone head.

## Final set — everything as recommended and as since ruled (3 Dec 26)

Drawn by `draw-final.mjs` on the real app: Monday really published to AL3, and in a second world to AL5, each with one
more change waiting. Twelve pictures, `img/final-<view-issued|view-working|edit-waiting>-<al3|al5>-<desk|phone>.png`.
All twelve were opened and looked at; no redraw was needed.

**What is in them:** the standard above; "N pending" at the left of the selector's line on a phone (both pages) and on
the "Changed in" line on a desktop; "Not yet signed" after "ALn waiting"; the "Working draft" chip and the bands gone;
both AL chips kept (D3120); each selector with its own look, untouched (D3123 — **replaced 3 Dec by D3129: View-only Sched's selector takes Edit Schedule's look, the app's button and menu; these pictures predate it**); and, by his answer 27 "B" (D3124), the
ALs of the "Changed in" line drawn as buttons.

**The AL buttons — how each of my earlier worries is solved**
- **Reading as pressable:** each AL is a small boxed button in the app's quiet button look, its word still in its
  amendment's colour, so the line is still the colour key. Phone: 28 tall, at least 36 wide, 6 apart. Desktop: 22 tall.
- **The Original:** it gets a grey "ORIG" button *before* the words "Changed in", so the line reads "ORIG · changed in ·
  AL1 AL2 AL3" and the words stay true.
- **Which one is on screen:** that button wears the app's "picked" look — a pale cyan fill and a cyan edge. The underline
  keeps its own meaning and is not touched: solid under the newest issued AL, dotted under the one waiting. So "newest"
  and "on screen" are two different signs and can sit on two different buttons (`final-view-working-*`: AL3 underlined,
  "AL4 waiting" picked).
- **The working draft:** "ALn waiting" is its button. With nothing waiting there is no such button and the selector is
  the way to the working draft.

**Two things this changes that he should hear plainly**
- **The issued view now shows "ALn waiting"** (it has to, to be pressed). Until now the issued view never said anything
  was waiting (D97's "never on the issued face" is about the "Not yet signed" mark, which still shows only on the
  working draft). It does answer his first wish: a member sees at once that a change is coming, without switching.
- **The line lists every version in every view**, a look back included — a change to D2970's rule that it stops at the
  version looked at.

**What it costs in height** (the "Changed in" line, measured)

| | plain words (before) | as buttons |
|---|---|---|
| phone, AL3, as issued | 23 | 42 |
| phone, AL3, working draft | 23 | 61 |
| phone, AL5, as issued | 23 | **76** |
| phone, AL5, working draft | 34 | **76** |
| desktop, AL3, either view | 23 | 32 |
| desktop, AL5, as issued | 23 | 32 |
| desktop, AL5, working draft | 23 | 55 |

At AL5 on his iPhone the line is 76 tall, about 50 more than as plain words: one row of buttons up to AL5, then "AL6
waiting" on a second row.

**What did not fit, or moves**
- **Phone, AL3:** "Not yet signed" has no room after the "AL4 waiting" button and drops under it, so the schedule below
  moves down 19px when the working draft is picked (`final-view-working-al3-phone`). At AL5 it sits beside "AL6 waiting"
  and nothing moves.
- **Desktop, AL5:** the buttons leave no room for the two marks on the same row; they take a second row in the working
  view and the schedule below moves down 23px (`final-view-working-al5-desk`, `final-edit-waiting-al5-desk`). At AL3 they
  fit and nothing moves.
- In every picture the head itself — selector, tag, count, ⓘ — is in the same place in both views.
- **From AL6 or AL7 on a phone** the buttons will take a third row. Not drawn.

**Not drawn in this set:** a look at an earlier version with the buttons, the 375 phone, and a day whose newest version
is the Original with a change waiting ("ORIG · changed in · AL1 waiting").
