# Admin → Users — four cards, 70 to 73 (3 Dec 26) — round 2

Round 2: a fresh Fable 5.2 reviewed round 1's words (`CARDS-fable-review.md`); its changes are taken here, with the
coordinator's calls on it, which govern where they differ (card 72's recommendation turned, C left out of card 70, card
71's strip closed, card 73 one decision on the words). Round 1 is this file at commit `a13c44c46`.

Drawn by an Opus 5.5 helper of chat 235 on the app as built on this branch, by presses; what is not built yet (the
jumps, each card's choices, card 72's mark on Heron's row) is drawn over the running page by `c-draw.mjs` and
`c-draw2.mjs`, never written into the app. The teal dashed ring is the picture's mark, not the app's. The line "For the
reviewer" under each card is not part of the card.

Your phone = your iPhone's size in the test browser for Apple's phones (402 wide), Safari's page zoom drawn as the
screen made that many times smaller. Your PC = 1536 × 730 at 125%, pictures at twice that. Signed in: Hunter (admin of
142) for 70, 72 and 73; Mako (admin of 150) for 71.

## Look at now

- **70** — On an iPhone zoomed in, the four jump buttons do not fit one row. Recommended: two rows of two, all in sight.
- **71** — When People has nobody in it, do its two column heads stay? Recommended: they stay, with no gap under them.
- **72** — On Admin → Users, should another squadron's heading count a man who has not joined yet? Recommended: no — "9 people", and his row says "posting in 14 Dec".
- **73** — What should a screen reader call the list under Users? Recommended: "In Users".

---

## 70. On an iPhone zoomed in, how should the jump buttons fit?

**When:** an admin who has made Safari's pages bigger on his iPhone (the "aA" button, 150% or more) opens Admin →
Users. Every visit, for as long as he keeps that zoom. Few people zoom this far.

**Example:** Hunter (admin of 142) keeps Safari's page zoom at 150% and opens 142's Admin → Users on his iPhone.

**What he would see, as planned:** under the search, four jump buttons — People, Outgoing, Incoming, Others. At normal
size they share the row with their counts. At 125% the counts no longer fit, so they leave the buttons (the group
headings still show them), and the four words fit. At 150% the four words no longer fit: "Others" runs past the right
edge. At 200% it is worse — "Incoming" is cut in half and "Others" cannot be seen at all. A real iPhone draws wider
letters than the browser these pictures were taken in, so on your phone all of this starts a little sooner.

At 200% the list of people under the buttons is already hard to read today — each callsign breaks a few letters to a
line. That is a separate fault, not this card.

![c70-over-z150](c70-over-z150.png)
*As planned, at 150%: "Others" (ringed row) runs past the right edge.*

![c70-over-z200](c70-over-z200.png)
*As planned, at 200%: "Incoming" is cut in half; "Others" cannot be seen.*

![c70-wrap-z150](c70-wrap-z150.png)
*A, at 150%: two rows of two (ringed), all four in sight, and the counts fit again — People 59, Outgoing 1, Incoming 1,
Others 1.*

![c70-wrap-z200](c70-wrap-z200.png)
*A, at 200%: two rows of two, all four in sight.*

![c70-slide-z150](c70-slide-z150.png)
*B, at 150%: one row that slides sideways (ringed). "Incoming" fades at the edge; "Others" is reached by sliding the
row with a finger.*

![c70-slide-z200](c70-slide-z200.png)
*B, at 200%: only "People" and part of "Outgoing" are in sight.*

**A (recommended):** two rows of two — every jump in sight, one tap away; the counts come back wherever they fit (at
150% they do). It costs one more row: at 150%, the part that stays at the top while he scrolls takes 31% of the screen
instead of 25% (at 200%, 41% instead of 33%). On a real iPhone at 200% "Outgoing" may not fit half a row; the buttons
would then stand one to a row, about half the screen.
**B:** one row that slides sideways — it keeps one row, but the jumps that do not fit are out of sight until he slides.
**Until you choose:** built as A.

Shorter words ("Out", "In") were tried: they fit at 150%, but at 200% they still run past the edge, and "In" is too
small a button to tap.

*For the reviewer:*
- Normal size and 125% measured on the running app this round (`c70-measure-z100.txt`, `c70-measure-z125.txt`): at
  normal size the four with counts share the row (328 wide); at 125% the row is 248 and the four with counts in equal
  shares do not fit, while the four words alone end 23 short of its edge. That the words-with-counts look also fails at
  125% is Pass 0's measure (`2026-12-03-msq-s2-u6-pass0/fit.txt`: 269 needed of 248).
- The percentages are measured (`c70-*-mid.txt`): scrolled, the bar and the pinned part end at 146 or 180 of 583 (150%)
  and of 437 (200%).
- In the test browser "Outgoing" fits half the row at 200% by about 2 points; that is the risk named in A.
- The two faults seen while drawing, outside this card: at 200% each callsign wraps a few letters a line
  (`c70-wrap-z200-mid.png`; at 150% the rows read normally, `c70-slide-z150-mid.png`); at 150% and 200% the top bar's
  right end runs off the screen. Both are the app as it stands today — the host files them.
- Shorter words' pictures stay in the folder, off the card: `c70-short-z150.png`, `c70-short-z200.png`.

---

## 71. When People has nobody in it, do its two column heads stay?

**When:** an admin opens Admin → Users while every one of his squadron's own men has a posting date coming. Rare.

**Example:** Mako (admin of 150, and its only man) has a posting-out date of 4 Jan. He opens 150's Admin → Users.

**What he sees:** "People · 0". The line "Nobody matches." under it goes, as you ruled. The two column heads, SIGN-IN
and ROSTER, still stand under it, with no row beneath. Just below, under Outgoing, is Mako's own row with its two dots.

![c71-keep-d](c71-keep-d.png)
*A, desktop: "People · 0" and its two heads (ringed), with nothing under them taking any space. Mako's row under
Outgoing sits just below, its two dots under those heads.*

![c71-gone-d](c71-gone-d.png)
*B, desktop: "People · 0" alone (ringed).*

![c71-keep-p](c71-keep-p.png)
*A, phone.*

![c71-gone-p](c71-gone-p.png)
*B, phone, from the same place on the page: a line shorter.*

**A (recommended):** keep the two heads, with no gap under them. Here they sit just above Mako's row, so they name his
two dots. (On a normal day People has dozens of rows between the heads and Outgoing, so Outgoing's dots are far from
their heads anyway.) Nothing else on the page moves.
**B:** the heads go too. "People · 0" stands alone, a line shorter, and the dots below have no heads on the page.
**Until you choose:** built as A.

*For the reviewer:*
- The heads are drawn only under People and in the opened Archived fold; Outgoing and Incoming have none.
- A's gap is closed in the picture: the list ends at the heads' own rule, so "Outgoing · 1" stands the same 24 below
  the last thing above it in A as in B (`c71-keep-*.txt`, `c71-gone-*.txt`). The `"before"` in each listing is the
  page as built; `"after"` is the look drawn.
- Nobody in any group can happen: a squadron just made, before its first man is added — its first admin comes from
  another squadron and stands under "From other squadrons" with no dots (as 150 was made in this kit; not pictured).
  There the heads would stand over nothing at all; whether they show then is the builder's to settle with A.
- As built today, with the line still there: `c71-asbuilt-{d,p}.png`.

---

## 72. On Admin → Users, should another squadron's heading count a man who has not joined yet?

**When:** an admin looks at the foot of his Admin → Users, where the other squadrons are folded, while another squadron
has a man posting in — for the days or weeks between his post-in being entered and the date itself.

**Example:** Hunter (admin of 142) opens 142's Admin → Users on 3 Dec. Heron (WSO) joins 149 on 14 Dec. You ruled that
Admin → Squadrons counts 149 as 9 people until 14 Dec (being built now; it still shows 10 today).

**What he sees today:** at the foot of the page, "149 · 10 people". Opened, it lists 10 names, Heron among them, with
nothing saying he joins on 14 Dec. On 149's own page Heron already stands under Incoming with "posting in 14 Dec".

![c72-a-d](c72-a-d.png)
*A: "149 · 9 people" (ringed). The 1 above counts the man from another squadron who can view 142.*

![c72-a-open-d](c72-a-open-d.png)
*A, opened: all ten names still listed; Heron's row (ringed) says "posting in 14 Dec", as on 149's own page.*

![c72-b-d](c72-b-d.png)
*B, as built: "149 · 10 people" (ringed).*

![c72-b-open-d](c72-b-open-d.png)
*B, opened: ten names; Heron's row (ringed) looks like the other nine.*

**A (recommended):** "149 · 9 people", as Admin → Squadrons will say, and Heron's row says "posting in 14 Dec", as on
149's own page. All ten are still listed, so he can still be given access ahead.
**B:** as built — "10 people", Heron's row unmarked. Until 14 Dec the two Admin pages give different counts for 149.
**Until you choose:** left as built, B.

*For the reviewer:*
- The mark on Heron's row is the app's own, copied whole from 149's own page (Kestrel signed in, Heron under "Incoming
  · 1": `c72-source-149-d.png`, its markup in `c72-source-149-d.txt`) — no new word. It is new on this row, so this
  card is its picture.
- Phone pictures of the same: `c72-{a,a-open,b,b-open}-p.png`.
- Heron was archived and restored by Kestrel on 149 with a post-in date of 14 Dec (`c-stage2.mjs`).
- "Until you choose" is B because nothing is built for this question in U6 unless he picks A (the brief: drawn, not
  built).

---

## 73. What should a screen reader call the list under "Users"?

**When:** an admin who uses a screen reader (it reads the screen aloud) moves down Admin's left column on his PC. Rare —
only someone who uses one.

**Example:** Hunter (admin of 142) has his PC's screen reader on. He is on Admin → Squadrons and moves to the list under
Users.

**What he would hear, as planned:** "On this page, list, 4 items" — but the page open is Squadrons, not Users. (You
ruled that the list stays under Users on every Admin page.) On Users itself the name was true; it is untrue only on the
other three Admin pages.

![c73-squadrons-d](c73-squadrons-d.png)
*Admin → Squadrons open. The list under Users (ringed) — People 59, Outgoing 1, Incoming 1, From other squadrons 1 —
is not about the page beside it. (Squadrons still reads "10 people" for 149 today; see card 72.)*

**A (recommended):** "In Users". He hears: "In Users, list, 4 items", then "People, 59", "Outgoing, 1"…
**B:** "Jump to a part of Users". He hears: "Jump to a part of Users, list, 4 items", then the same four.
**Until you choose:** built as A.

*For the reviewer:* the words are the Fable reviewer's (`CARDS-fable-review.md`, "The spoken name"). Either way, while
Users is open the lit jump is read as the one he is on; on the other Admin pages none is. One check for the builder:
listen once with the screen reader on that "Users, button… In Users, list" does not sound like a stutter.

---

## How the pictures were made

- The build of this branch (`npm run build` under the checks lock "claude/msq-s2-u6q-235 — U6 cards 70-73"), served by
  `vite preview` on 4761 (checked free first) for each run, under the lock each time, both released when the run ended.
- The world, every step a press: `c-world.mjs` (150 made, Mako added, Hunter Plan of 149 and View of 150, Ranger View
  of 149 and 150) → `c-stage.mjs` (Cinch posting out 4 Jan, Basher posting in 14 Dec, Kestrel given View of 142) →
  `c-stage2.mjs` (Heron, 149, posting in 14 Dec; Mako posting himself out 4 Jan on the Leave War).
- `c-draw.mjs [70,71,72,73]` drew round 1; `c-draw2.mjs [70m,71,72]` drew round 2 (the measures at normal size and
  125%, card 71's closed gap and matched phone pair, card 72's new A). Each picture has a `.txt` beside it.
- The kit (`c-lib.mjs`) is Pass 0's, with the port, the scratch folder and the desktop picture density changed.
- The page: `page-build.mjs page-cards.json page.html` (copied from `2026-12-02-msq-s2-u5-morning/` and extended).
