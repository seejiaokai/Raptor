# Admin → Users — four cards, 70 to 73 (3 Dec 26)

Drafts, for a fresh Fable to review before they reach him. Drawn by an Opus 5.5 helper of chat 235. Every picture was
taken on the app as built on this branch, by presses; what is not built yet (the jumps, each card's choices) is drawn
over the running page by the script `c-draw.mjs`, never written into the app. The teal dashed ring is the picture's
mark, not the app's. The line "For the reviewer" under each card is not part of the card.

His phone = his iPhone's size in the test browser for Apple's phones (402 wide), Safari's page zoom drawn as the screen
made that many times smaller. His PC = 1536 × 730 at 125%, pictures at twice that. Who is signed in: Hunter (admin of
142) for 70, 72 and 73; Mako (admin of 150) for 71.

## Look at now

- **70** — On a phone zoomed in, the row of jumps no longer fits. Recommended: two rows, all four in sight.
- **71** — When People has nobody in it, do its two column heads stay? Recommended: they stay.
- **72** — Should the other squadrons' headings on Admin → Users count as of today? Recommended: no, keep counting the names listed.
- **73** — What should a screen reader call the list under Users? Recommended: a name that is true on every Admin page (words to come).

---

## 70. On a phone zoomed in, how should the row of jumps fit?

**When:** an admin who has made Safari's pages bigger on his iPhone (the "aA" button, 150% or more) opens Admin →
Users. Every visit, for as long as he keeps that zoom. Few people zoom this far.

**Example:** Hunter (admin of 142) keeps Safari's page zoom at 200% and opens 142's Admin → Users on his iPhone.

**What he would see, as planned:** under the search, four jump buttons — People, Outgoing, Incoming, Others. At normal
size they share the row. At 125% their counts leave the buttons (the group headings still show them). At 150% and 200%
even the four words do not fit: the row runs past the card's right edge, "Incoming" is cut off and "Others" is off the
screen. Our test browser draws narrower letters than his iPhone, so on his phone this starts sooner.

![c70-over-z200](c70-over-z200.png)
*As planned, at 200%: the row (ringed) runs off the right edge. "Incoming" is cut in half; "Others" cannot be seen.*

![c70-wrap-z200](c70-wrap-z200.png)
*A, at 200%: two rows of two (ringed). All four in sight.*

![c70-wrap-z150](c70-wrap-z150.png)
*A, at 150%: two rows of two, and here the counts fit again — People 59, Outgoing 1, Incoming 1, Others 1.*

![c70-slide-z200](c70-slide-z200.png)
*B, at 200%: one row that slides sideways (ringed). "Outgoing" fades at the edge; Incoming and Others are reached by
sliding the row with a finger.*

![c70-short-z200](c70-short-z200.png)
*C, at 200%: shorter words, "Out" and "In". It still runs past the edge, and "In" is a very small button.*

**A (recommended):** two rows of two — every jump in sight, one tap away; the counts come back wherever they fit (at
150% they do). It costs one more row at the top: scrolled down at 200%, what stays at the top takes 41% of the screen
instead of 33%.
**B:** one row that slides sideways — it keeps one row, but the jumps that do not fit are out of sight until he slides.
**C:** shorter words — still too wide at 200%, and "In" becomes a very small button.
**Until you choose:** built as A.

*For the reviewer:*
- Why A: iPhone pages rearrange for big text by stacking, not by sliding, and someone who zooms is the one least likely
  to notice a faded edge. B's one strength is the height it saves (one row of 28 plus its gap of 6, 34 in all).
- The figures are measured (`c70-*-mid.txt`): at 200% the screen is 437 high in the page's own units; scrolled, the bar
  and the pinned part end at 146 (one row: 33%) or 180 (two rows: 41%). At 150%: 25% against 31%.
- Spare pictures: the scrolled whole screens `c70-{over,wrap,slide,short}-z{150,200}-mid.png`; B at 200% slid to its
  end `c70-slid-z200.png` (only "Others" in sight); every look at 150% (`c70-*-z150.png`).
- **A risk in A on his own iPhone at 200%:** in the test browser "Outgoing" fits half the row by about 2 points; Apple's
  letters are wider, so there it may not, and the jumps would then stand one to a row (four rows, about half the
  screen). At 150% there is ample room (half the row 94, "Outgoing 1" needs 68). Named for his iPhone look.
- **Seen while drawing, not this card:** at 200% the rows of people themselves break apart — each callsign wraps a few
  letters a line ("Pi / st / o / n"), `c70-wrap-z200-mid.png`. At 150% the rows read normally (`c70-slide-z150-mid.png`).
  And at 150% and 200% the top bar's right end runs off the screen. Both are the app as it stands today, outside U6.
- Every look carries on from the planned third look (no counts in the buttons), the chip as the approved drawings draw
  it; A's counts come back by the plan's own first step applied to half the row.

---

## 71. When People has nobody in it, do its two column heads stay?

**When:** an admin opens Admin → Users while every one of his squadron's own men has a posting date coming. Rare.

**Example:** Mako (admin of 150, and its only man) has a posting-out date of 4 Jan. He opens 150's Admin → Users.

**What he sees:** "People · 0". The line "Nobody matches." under it goes, as you ruled. Still under the heading stand
the two column heads, SIGN-IN and ROSTER, with no row under them. Just below, under Outgoing, is Mako's own row with its
two dots.

![c71-keep-d](c71-keep-d.png)
*A, desktop: "People · 0", then SIGN-IN and ROSTER (ringed) over nothing. Below, Mako's row under Outgoing — its two
dots sit under those two heads.*

![c71-gone-d](c71-gone-d.png)
*B, desktop: "People · 0" alone (ringed). Mako's two dots below have nothing naming them.*

![c71-keep-p](c71-keep-p.png)
*A, phone.*

![c71-gone-p](c71-gone-p.png)
*B, phone.*

**A (recommended):** keep the two heads. They also name the two dots on the rows under Outgoing and Incoming, which
have no heads of their own, and nothing on the page moves.
**B:** the heads go too. "People · 0" stands alone, a little shorter, and the dots below have no heads on the page.
**Until you choose:** built as A.

*For the reviewer:* the column heads are drawn only under People and in the opened Archived fold; Outgoing and Incoming
have none (read in the app's code and seen in the pictures). As built today, with the line still there:
`c71-asbuilt-{d,p}.png`. In A the empty strip under the heads is the list's own space, as built.

---

## 72. Should the other squadrons' headings on Admin → Users count as of today?

**When:** an admin looks at the foot of his Admin → Users, where the other squadrons are folded, while one of them has
a man posting in. Whenever any man of another squadron has a post-in date coming.

**Example:** Hunter (admin of 142) opens 142's Admin → Users on 3 Dec. Heron (WSO) joins 149 on 14 Dec. You ruled that
Admin → Squadrons counts 149 as 9 people until 14 Dec.

**What he sees:** at the foot of the page, "149 · 10 people". Opened, it lists 10 names, Heron among them, with nothing
saying he joins on 14 Dec.

![c72-built-d](c72-built-d.png)
*A, as built: "149 · 10 people" (ringed).*

![c72-today-d](c72-today-d.png)
*B: "149 · 9 people" (ringed), counted as of today.*

![c72-open-d](c72-open-d.png)
*149 opened, either way: 10 names. Heron (ringed) looks like the other nine.*

**A (recommended):** keep "10 people" — the heading counts the names he finds when he opens it, as every folded heading
on the page does ("View only · 1 person", "150 · 1 person"). Admin → Squadrons says 9 until 14 Dec.
**B:** "9 people", as Admin → Squadrons — but opened it still lists 10 names, and nothing shows which one is not counted.
**Until you choose:** left as built, A.

*For the reviewer:* phone pictures of the same: `c72-{built,today,open}-p.png`. Heron was archived and restored by
Kestrel on 149 with a post-in date of 14 Dec (`c-stage2.mjs`); on 149's own page he stands under "Incoming · 1". On
142's page the fold lists him with no tag (`c72-open-d.txt`). Admin → Squadrons still reads "10 people" today; it
reads 9 once U6 builds your ruling. A third way — 9, and Heron left out of the fold until his date — would change who
is listed and stop him being given access ahead; not drawn.

---

## 73. What should a screen reader call the list under "Users"?

**When:** an admin who uses a screen reader (it reads the screen aloud) moves down Admin's left column on his PC. Rare —
only someone who uses one.

**Example:** Hunter (admin of 142) has his PC's screen reader on. He is on Admin → Squadrons and moves to the list under
Users.

**What he would hear, as planned:** "On this page, list, 4 items" — but the page open is Squadrons, not Users. (You
ruled that the list stays under Users on every Admin page.)

![c73-squadrons-d](c73-squadrons-d.png)
*Admin → Squadrons open. The list under Users (ringed) — People 59, Outgoing 1, Incoming 1, From other squadrons 1 —
is not about the page beside it.*

**A (recommended):** a name that is true on every Admin page — draft: "Groups on the Users page".
**B:** draft: "Jump to a group in Users".
**Until you choose:** built with a marked stand-in name.

*For the reviewer:* the words of the name are yours to write (two drafts above). Either way, while Users is open the
lit jump is read as the one he is on; on the other Admin pages none is lit. The picture's list is drawn on the running
page after a real press on Squadrons (`c-draw.mjs`, card 73).

---

## How the pictures were made

- The build of this branch (`npm run build` under the checks lock "claude/msq-s2-u6q-235 — U6 cards 70-73", released
  when the last run ended), served by `vite preview` on 4761 (checked free first), stopped afterwards.
- The world, every step a press: `c-world.mjs` (150 made, Mako added, Hunter Plan of 149 and View of 150, Ranger View
  of 149 and 150) → `c-stage.mjs` (Cinch posting out 4 Jan, Basher posting in 14 Dec, Kestrel given View of 142) →
  `c-stage2.mjs` (Heron, 149, posting in 14 Dec; Mako posting himself out 4 Jan on the Leave War).
- `c-draw.mjs [70,71,72,73]` draws each card; each picture has a `.txt` beside it with what was read and measured.
- The kit (`c-lib.mjs`) is Pass 0's, with the port, the scratch folder and his PC's picture density changed.
