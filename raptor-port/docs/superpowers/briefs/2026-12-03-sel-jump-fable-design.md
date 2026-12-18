# [SEL-JUMP] — design brief for a fresh Fable (his D3077, D3078, 3 Dec 26, chat 233)

You are a fresh Fable designer. The owner (not technical; he reads only pictures and plain words) turned down the host's
drawing of this layout as "pretty ugly" and asked for you to design it (D3078). Design it; draw it on the real app; write
a short note. **Change no source file under `raptor-port/src`** — this is a drawing job; the host builds what he picks.

## The surface and the fault

View-only Sched (the read-only week page everyone reads, members mostly on iPhones, schedulers mostly at a desk). A day
that is **published** (here Monday, AL2 issued) **with a change waiting** (AL3 not yet published). Its day head carries a
version **selector** with two choices: "AL2 — as issued" (the default) and "Working draft — not issued" (the scheduler's
live copy). People switch between the two, often back and forth, to see what is about to change.

Picking "Working draft" adds to the head: a "Not yet signed" mark (or "Not yet published" once all four have signed), a
"1 pending" button (opens the list of changes waiting), and a "Working draft" chip; and under the "Signed" and "Changed
in" lines a dashed band: "Viewing **Working draft** — not issued · the issued schedule is AL2". Today the selector jumps
(desktop: about 320px left and a row down; phone: the AL2 tag and the ⓘ move).

**Look at these first (all in `raptor-port/docs/mock/2026-12-03-sel-jump/img/`, 2x pictures):**
`desk-1-issued.png`, `desk-2-working-now.png` (today), `desk-3-working-new.png` (the host's fix), `phone-2-working-now.png`
(today), `phone-6-issued-right.png` and `phone-7-working-right.png` (the host's fix with his idea — the one he called ugly),
`desk-5-three-say-it.png` (the three places that say "Working draft"). His two screenshots are the same as desk-1 / desk-2.

## What he has said (his rulings — these bind)

- **D3077:** the selector stays in exactly one place whichever of the two it shows, on a desktop and a phone; what the
  working draft adds never moves it. Also the AL2 tag and the ⓘ should not move (the standing rule: a control pressed
  again and again never moves under the finger — design guide §3, lessons 16, 40, 94).
- **His idea (3 Dec, not yet ruled):** on the phone put the selector at the right, under a right thumb — "members do
  that more often to see if there's any draft changes". Take it as a strong lean, not a fixed rule; if your design puts
  it elsewhere, say why.
- **D3078:** the host's drawing (selector right, ⓘ after it, "Not yet signed" + "1 pending" on a third line at the left)
  is ugly. Do better.
- **His question, 3 Dec:** "do we even need all these info" — about the band "Viewing Working draft — not issued · the
  issued schedule is AL2". Every fact in it is also said elsewhere (the selector says "Working draft — not issued"; the
  AL2 tag and the "Signed AL2" line say the issued one is AL2). Question 22 on his page already recommends removing the
  "Working draft" chip for the same reason. Treat the whole block — head, Signed line, Changed-in line, band — as yours to
  make leaner. The rule (D846, D847, D942): text that only repeats what the screen already makes plain is **named and
  recommended for deletion, with any fact that would leave the screen with it** — never a warning or a fact he needs. So
  your note lists each thing you remove and confirms which other part still says it.

Also binding (`.claude/rules/decisions/design.md`, `raptor-port/docs/design-practices.md`):
- Use the app's own parts and colours — the existing selector, the AL tags, the "Not yet signed" mark, the "1 pending"
  button, the ⓘ. Button sizes do not change (D487). No glow (D887). Nothing new he has not seen unless you show it.
- The Raptor look, cleaner the way Apple's is (D821); a working screen stays dense (D812); fewer words (D726); no added
  height where a change of surface or spacing would do (guide §3); a phone thing takes a sensible width.
- The Edit Schedule week has its own day head (scheduler's plans selector, Publish AL…) — out of scope; do not change it,
  but if your design would read inconsistent beside it, say so in a line.
- Words: if you change or add any on-screen words, give them in the note (you are the app's word-writer, D2441); keep
  "AL2 — as issued" and "Working draft — not issued" unless you have a strong reason.

Read before designing: `raptor-port/docs/design-practices.md` — its head, §0, §3, §4, §6 and §9 (his design lessons)
whole; `.claude/rules/decisions/design.md`; `raptor-port/docs/PRODUCT.md`. The current code, to see what is drawn:
`raptor-port/src/ui/html.ts` — `viewVerSelHTML` (~line 453), `nysMarkHTML` (~417), `dayStatHTML` (~1840–1960), the head
assembly (~2036–2043) and the band (`dprev-bar work`, ~2026); styles `raptor-port/src/ui/scheduler/03-week.css` (~340–530)
and the phone rules `09-week-responsive.css` (~455–485).

## How to draw it

A preview of the current build is served at `http://localhost:4891/Raptor/` (sign in `ad` / `a`). The host's drawing
script `raptor-port/docs/mock/2026-12-03-sel-jump/draw-q21.mjs` shows the whole recipe: it publishes Monday to AL2 with
a change waiting, opens View-only Sched, and redraws the head by moving the page's own parts and adding inline styles
(nothing saved). Copy it to `raptor-port/docs/mock/2026-12-03-sel-jump/fable/draw-fable.mjs` and change only the
redrawing. Run from `raptor-port/`: `ALW_URL=http://localhost:4891/Raptor/ node docs/mock/2026-12-03-sel-jump/fable/draw-fable.mjs`.
Write the script with the file tools (the shell guard refuses inline scripts with backslashes). Do not run `npm` builds,
the test suites, or anything that takes the checks lock.

Draw **2 or 3 designs** (one your recommendation), each at the desktop (1536 wide, 2x) and his iPhone's size (402 wide,
WebKit, 2x), each in **both views** ("AL2 — as issued" and "Working draft"), so he can see nothing moves. Also check the
narrowest phone (375 wide) for your recommended design. Pictures to `raptor-port/docs/mock/2026-12-03-sel-jump/fable/img/`,
named `<design>-<desk|phone>-<issued|working>.png`. Cut each picture to the day head down to the end of the band (or
where the band was). Look at every picture you make before you write the note; fix and redraw once if a picture shows a
fault; stop there.

## What to hand back

Write `raptor-port/docs/mock/2026-12-03-sel-jump/fable/NOTE.md` (and return its text as your answer): for each design, one
paragraph — what moves where and why, what it removes and which part still says each removed fact, its pictures by name;
your recommendation and why, in plain words he would understand; anything that changes words; any risk (a long squadron
note, "Not yet published" instead of "Not yet signed", a day with no change waiting, a never-published day — which still
uses the drafts picker — say how your design treats each). Do not commit or push; the host does.
