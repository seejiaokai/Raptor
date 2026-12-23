# BL5: a fresh, blind Opus read of the bell's drawing-check part list (`scripts/drawcheck/specs/msq-s3-bell.mjs`)

This was a read only. No file in the repo was changed.

**What I read:** the part list; the machinery (check, compare, lib's measureParts, record); all five approved pictures,
each one looked at; the five drawing records (each part's words, boxes and looks dumped and checked); the three runs
(this branch, before BL1, and between BL1a and BL1b), with the build's own measurements from the green run's
`report.json`; `e2e/msq-s3-bell.spec.ts`; `topbits.tsx` (BellLine, NumCol, AfterName, SqnBox, BellShowRow, bellMarks);
the `.bl-*` rules in `02-shell.css`; and the full rows of D2624, D2628, D2638, D2319, D2652, D2730 and D2731. I also read
the BL5 part of the backlog item. To check how the drawing was made, I read the replay copy's
`scripts/handpass/n176/{world,draw-e3,draw-r5b-both,draw-lib}.mjs` under `D:/raptor-work/326/replay`.

**What I checked and found sound (so not findings):**
- Every drawing-side `{sel, nth}` picks the line its label names. I checked each one against the record's own words.
  - e3d and e3d2: `.bl-line` count 5, and every line has exactly one dot, one name and one `.bl-what`. l142 is nth 1
    ("142 / Duty / You were added · Hunter"). read149 is nth 4 ("149 / Squadron Day / … · Saber", read, dot clear).
  - e3h: `[data-n176col]` count 3, and nth 2 is "142". The own lines' hidden '000' placeholders are dropped by
    measureParts' visibility filter, so that count is right. The own line `.bl-name`/`.bl-what` nth 4 is "Hunter" and
    "Given Plan of 149: full access to 149 · Saber".
- The build-side tagging cannot silently measure the wrong line. A wrong "You were added" line would wear another number,
  and the num `text` check would turn the run red.
- The phone drawings were taken in WebKit, isMobile, at scale 2 (n175/lib.mjs), the same as the check's phone states.
- The replays' pixel differences sit in the date and age strip only. I worked out e3h's box
  [266,135,691,565] in CSS pixels: it starts at about x 988, just after "Hunter" ends (982). No measured part's
  edge falls inside it.
- No comparison passes whatever the build draws. Every place is measured from the line, which is matched by what it is,
  and never from a part that moves with the thing measured. The pre-BL1 and BL1a runs went red on exactly what each was
  missing.

---

## Findings, most important first

### 1. HIGH: 150's number on a line, and a column of three squadrons, are measured nowhere. The reason given for that does not hold

**What is missed.** In e3d, e3d-p and e3d2, the drawing's lines 2, 3 and 4 are its holiday lines of 142, 150 and 149
("Squadron Day / 1 input needs an OIL answer · Saber"). They show:
- 150's blue number in the column;
- three different squadrons' numbers standing in one column;
- in e3d2, the two read lines, 150's and 149's, keeping their colours.

The part list measures only the cloned Plan line and one 142 line. 150's colour is held on its Show button alone. The
browser test does the same: its header says no 150 line can be raised.

**Why the stated reason is wrong.** The spec's header and the browser test's header both say "no 150 line can be raised
by presses today", because Plan of 150 can only be given by 150's admins or a master admin. But the drawing's own 150
line WAS raised by presses, not by Plan. The steps are in `n176/world.mjs` steps 1–2 and `n176/draw-e3.mjs` lines 2–6:
1. Saber (master admin) adds a person with Home squadron 150 (Mako, Jackal, Onyx).
2. He picks 150 and files a Duty for that man.
3. He adds a holiday "Squadron Day" on that day, leaving the OIL list with "Later".

That writes "1 input needs an OIL answer · Saber" to 150's admins' bells, a master admin included, so it lands in
Saber's own bell. The same steps on 142 and 149 make the drawing's other two holiday lines. On 149 it also lands in
Hunter's bell, since he holds Plan of 149: that is e3h's line 0. I have not run this on today's build, so it needs
trying. If it works, the "no 150 line" sentence in both headers is wrong.

**A wrong build that passes today**, the drawing check and the browser test alike:
- `SqnBox` gets no colour for a squadron made at runtime. For example, `colourOf` reads a slot that a newly made
  squadron's lines do not carry, while the Show row reads it another way. Every 150 line then draws in the grey box.
- A third squadron's number falls outside the column. For example, `bellMarks.widths` is built from the first two
  numbers worn.
- A read 150 line loses its colour.

Saber's lines only ever wear 142 and 149, which are coloured correctly in every one of these builds.

**The fix:**
1. Add the drawing's own presses to `makeWorld`, as Saber:
   - "+ Add a person", Home squadron 150, one man with no sign-in;
   - pick 150, file a Duty for him on day X, add a holiday on X, OIL "Later";
   - the same on 149 and on 142.
2. Give each holiday a different name ("Day 142", "Day 150", "Day 149"). The lines are then told apart by their words,
   never by their marks. In `tagLines`, tag `.bl-name` "Day 150" as `h150`, and so on.
3. Add parts `h150-*`, `h149-*` and `h142-*`, each matched to its drawing line by `lineParts(…, DL(3) / DL(4) / DL(2),
   '[data-dc-line="h150"]' …)`.
4. In e3d2, read the build's 150 and 149 holiday lines by a press, as the drawing reads its bottom two. Compare `read150`
   against DL(3) and `read149` against DL(4), so read is compared with read, line for line.
5. In e3h, add `h149` against DL(0). This also puts two squadrons' numbers in Hunter's column.

**One more use of the same steps.** They can raise a line for a squadron whose number has another length, for example
1500, which the world already makes. That lets the browser test hold "a narrower number in a wider column" after all.
Its header also says this cannot be raised.

**Cost.** Every new drawing-side part needs the record taken again (the replay recipe in the header). A record holds
only the parts that were measured when it was taken, and a part missing from it reads as "not in the drawing", which is
red.

### 2. MEDIUM: nothing checks that the coloured boxes do not glow

**The gap.** `LOOK` is fill, edge, corners, colour and letters. Shadow is not in it. D887 says nothing in the app
glows, and the stylesheet's own comment on `.bl-sqn.sqc` says "No shadow: nothing glows (D887)". The browser test does
not read a shadow either.

**A wrong build that passes both:** `.bl-sqn.sqc{box-shadow:0 0 6px rgb(var(--sqc))}`, or the same on
`.bl-sqns .fchip.on.sqc`. That is a coloured halo on every number, every home number and every Show button.

**The fix.** Add `'shadow'` (or `'ring'`, which is stricter) to `LOOK`. The records already hold `shadow: none` for
plan-num, plan-home, l142-num, read149-num and show-142/149/150, and the green build measures `none` on each. So this
adds no noise and needs no new record. Add it to the dot parts too, so the unread dot cannot glow either.

### 3. MEDIUM-LOW: "his own account's line keeps the column's place, empty" is only partly measured

**What is measured.** `own-name` is measured by place only. That catches a missing column (the name at 27 rather than
66), as the pre-BL1 run showed.

**What passes:**
- (a) A number drawn in his own line's column. The name still starts at 66, so the run stays green. D2319 and D2624
  say his own account's lines wear none.
- (b) A home number after his own name ("Hunter [142] Tue 8 Dec").
- (c) His own line's unread dot in any colour, or missing. The own line has no dot part.

The browser test holds (a) and (b) (`l.num` and `l.after` are null on own lines). Nothing holds (c). So for (a) and (b)
the part list's label claims more than it measures.

**The fix**, all with the record taken again:
- Part `own-t`: drawing `in_(DL(4), '.bl-t')`, build `` `${BOWN} .bl-t` ``, check `['words-place']` measured from
  `own-line`.
  - The drawing's hidden '000' and the build's hidden `.bl-sqw` both carry no visible words, so the words start at the
    name (66).
  - A number shown in the column starts them at 27, which turns the run red. That holds (a).
- Part `own-day`: drawing `in_(DL(4), '.bl-day')`, build `` `${BOWN} .bl-day` ``, check `['place']` measured from
  `own-name`.
  - "Hunter" is the same width on both sides, so a box after the name pushes the day about 37px and turns the run red.
    That holds (b).
- Part `own-dot`: `in_(DL(4), '.bl-dot')` against `` `${BOWN} .bl-dot` ``, checks place, size, fill and corners,
  measured from `own-line`. That holds (c).

### 4. LOW-MEDIUM: an extra Show button passes

**The gap.** `show` checks place and height only, and each `show-N` button is matched by its position in the row. Any
button after the ones drawn is never measured.

**A wrong build that passes:**
- Hunter's row gains "150". He holds View of 150, and D2191 says a View holder's bell never shows that squadron.
- Or Saber's row gains a squadron he should not see.

The browser test holds Hunter's row exactly (['142','149']). For Saber it does not, since its world adds 1500.

**The fix.** Add `'width'` and `'text'` to the `show` part. The drawing and the build measure 182.7 and
"Show 142 149 150" on e3d, and 132.7 and "Show 142 149" on e3h, so this needs no new record.

### 5. LOW: on e3h, the Show buttons' "switched on" is never checked

**The gap.** On e3h, `showParts(…, false)` drops the look, because the drawing's buttons are the old blue. The pressed
state is never compared, and `hunterBell` presses nothing.

**A wrong build that passes:** Hunter's buttons draw switched off while his list still shows both squadrons.

**The fix.** Use the build selector `` { sel: `${SHOW} button[aria-pressed="true"]`, nth: i } `` in `showParts`, on every
state. An unpressed button then shifts the positions, and the `text` check turns red. The drawing side stays as it is.
This needs no new record.

### 6. LOW: nothing measures where the day stands after the name or the home number

**The gap.** `.bl-day` is never measured.

**A wrong build that passes:**
- The home number box glued to "Wed 25 Nov" with no gap.
- The line's own number drawn twice, in the column and again after the name ("Duty [142] Tue 29 Dec"). draw-e3's header
  says the mark is moved, not doubled.

The browser test holds the second one (no other line wears a number after its name), not the first.

**The fix**, with the record taken again:
- `plan-day`: `in_(cloned, '.bl-day')` against `` `${BPLAN} .bl-day` ``, `['place']`, measured from `plan-home`.
- `l142-day`: `in_(DL(1), '.bl-day')` against `` `${B142} .bl-day` ``, `['place']`, measured from `l142-name`.
  "Duty" is the same width on both sides.
- Leave read149 out: its names differ in width ("Squadron Day" against "Hunter").

### 7. LOW, already held by the browser test: the colour tolerance is wide

**The gap.** `sameColour` allows ±.08 alpha and ±12 a channel.
- A fill at .08, the old grey box's own alpha, passes against the drawing's .16.
- So do fills from .08 to .24 and edges from .52 to .68.

**Why it is low.** The browser test holds the exact recipe (`toBe` on .16 and .6) on numbers, the home number, the Show
buttons, and read lines too. The check's tolerance is the machinery's, so this is noted only.

### 8. LOW: two things that could turn the check red for reasons that are not the bell's

**(a) The list's place depends on the top bar.** The list is measured at its place on the page, and that place follows
what the top bar holds: Saber's sits 8px from Hunter's. Another job that adds a top-bar button would turn this check red
with nothing changed in the bell. That is defensible, but it is likely. The alternative is to measure the list's place
from the bell button, which would need a part for the bell button itself.

**(b) The read state is reached on a different page.** Opening the Plan line takes Saber to 149's Admin → Users (D2730
Q4). So e3d2 is measured over another page, and maybe with the top bar showing "149", while the drawing was over the
week.
- It matches today.
- If the Admin top bar ever differs, it will go red as noise.
- Finding 1's holiday lines would be read by a press that may open the OIL question instead. Either way, go back to the
  same page before measuring.

### 9. LOW: robustness only, nothing wrong today

**The gap.** `DL(n)` parts count the n-th `.bl-dot`, `.bl-name` or `.bl-what` across the whole list. A line with a
second `.bl-what` (the SANS "more" sentence) would move every later line along by one. Today's records are fine (5 for
5).

**The fix.** If the drawing is ever recorded again, limit each part to its own line:
`` `${LIST} .bl-line:nth-child(${n + 1}) .bl-what` ``. The cloned lines are siblings of the real ones, so this holds.

---

## Nothing found under

- **Q2, hollow comparisons.** There are two near-tautologies, both harmless: `show-label` measured from `show` (it is the
  row's first child), and the lines' `fill`, which is always see-through. Neither is a real gap.
- **Q4, things compared that should not be.** I found nothing compared that differs between the two worlds by nature.
  The days, ages, words and list height are rightly left out. Beyond the two risks in finding 8, nothing would be noise.
