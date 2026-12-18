# [SEL-JUMP] — the fresh Fable's designs (3 Dec 26)

**Model:** Fable 5.2 (`claude-fable-5-2`), a fresh helper that had not seen the host's design work beyond the brief and its
pictures. Drawn on the real app (the preview on port 4891) by `draw-fable.mjs`, which moves the page's own parts and saves
nothing. No file under `raptor-port/src` was changed; nothing was committed. The design skill (`impeccable`) was not run:
the work followed the design guide's head, §0, §3, §4, §6 and §9 directly.

Pictures are in `img/`, named `<design>-<desk|phone|phone375>-<issued|working>.png`, each cut from the day head down to
the top of the day's first box. Desktop 1536 wide at 2x; phone 402 wide (WebKit) at 2x; `phone375` is the narrowest phone.

## The idea behind all three

Today the working draft pushes four extra things into the day head (the "Not yet signed" mark, "1 pending", the "Working
draft" chip, and a band underneath). The head is too narrow to take them (a desktop day column is only 550 wide, a phone
346), so things wrap and the selector jumps. The host's fix gave the extras a third line in the head.

My answer: **the day head holds exactly the same things in both views, so nothing in it can move.** The two extras that
carry a fact move one line down, onto the "Changed in" line, right where "AL3 waiting" already stands. That line then
reads as one thought: *AL3 waiting · Not yet signed · 1 pending*. The other two extras only repeat the selector and go.

## Design A — recommended

- **What moves:** "Not yet signed" (or "Not yet published") and the "1 pending" button leave the head and stand on the
  "Changed in" line after "AL3 waiting". On a desktop they sit straight after it, on the same line. On a phone they do
  not fit beside it, so they drop to a second short line, set to the right, under the selector (the button under a right
  thumb). On a phone the selector sits at the right of its line with the ⓘ after it — his idea.
- **What it removes, and what still says it:**
  1. The **"Working draft" chip** — the selector beside it already reads "Working draft — not issued".
  2. The **dashed band** "Viewing Working draft — not issued · the issued schedule is AL2". Its first half is the
     selector's own words. Its second half ("the issued schedule is AL2") is still said by the AL2 tag in the head, by
     "Signed AL2" on the next line, and by the underlined AL2 on the "Changed in" line.
  Nothing else leaves; no warning and no fact he needs is lost.
- **Measured on the real app (both views compared):** on a desktop **nothing moves at all** — not the selector, the AL2
  tag, the 4 X 4, the ⓘ, nor any line of the schedule below (today everything below drops 58px). On a phone the whole head
  is identical in both views; the schedule below drops 13px for the short second line (today 78px). Same result at 375.
- **Height:** the working-draft view is 58px shorter than today on a desktop and 65px shorter on a phone. The issued view
  is unchanged in height.
- **Pictures:** `A-desk-issued`, `A-desk-working`, `A-phone-issued`, `A-phone-working`, `A-phone375-issued`,
  `A-phone375-working`. Worst case (six amendments out, AL7 waiting, "Not yet published", "12 pending" — these words were
  typed into the page for the picture): `A-long-phone-issued`, `A-long-phone-working`, `A-long-phone375-issued`,
  `A-long-phone375-working`.

## Design B — as A, but on a phone the selector takes the whole line

- **What differs from A:** phone only. The selector stretches across its line, the ⓘ at its end; the two marks sit at the
  left of their short line. The desktop is exactly A's (`A-desk-*`).
- **For it:** no empty half-line in the head; either thumb reaches it. **Against it:** it makes the selector wider than
  the app draws it today (184 → 324 on his iPhone), which is a change of a control's size and needs his word (D487); and a
  wide box for a two-item choice is heavier than it needs to be.
- **Pictures:** `B-phone-issued`, `B-phone-working`, `B-phone375-issued`, `B-phone375-working`.

## Design C — as A, without the AL2 tag in the head (his question "do we need 2 AL 2 chips?")

- **What differs from A:** the coloured AL2 tag beside the day's date is gone on View-only Sched; "Signed AL2" on the next
  line stays. Everything else is A.
- **Pictures:** `C-desk-issued`, `C-desk-working`, `C-phone-issued`, `C-phone-working`.
- See the next section for whether to take it.

## "Do we need 2 AL2 chips?" — my answer: keep both; if one must go, it is the head's, never the Signed line's

What each one says (read in the code, `verTagHTML` and `signedLineHTML`; not run on screen for the look-back case):
- The **head tag** says what the day is issued at right now — always the newest published version.
- The **Signed line's chip** says which version the four names signed — the version on screen.
- **On View-only Sched the two always show the same version.** Its only two choices are the newest issued version and the
  working draft, and under both the Signed line names the newest issued version. They differ only on Edit Schedule and
  the Scheduler Board while a scheduler looks back at an older version (head "AL2", line "Signed AL1").

Why I would keep both:
- The Signed line's chip is doing real work in this design. With the working draft picked the screen reads "Signed **AL2**
  Anvil Basher…" and under it "AL3 waiting · Not yet signed". Without the chip it would read "Signed … Not yet signed" —
  a contradiction. So that one stays in every design.
- The head tag is the at-a-glance status across the week: DRAFT on a day not yet published, ORIG or ALn on a published
  one, in the same spot on all three pages. With the working draft picked it is the only thing in the head that still
  says what is issued. Removing it on View-only alone would draw the same head differently from Edit Schedule and the
  Board (D1124), leave a gap where draft days show DRAFT, and save no height — only 40px of width nothing needs.

If he still wants one fewer, C is the way: drop the head tag on View-only Sched only. It is a proposal against his D111 and
D2982 (the head tag) — his to decide.

## My recommendation, in plain words

**A.** Flip the selector back and forth and the head does not change by a pixel, on a desktop or a phone — because there
is nothing in it that depends on the view. The two facts the draft adds sit beside the word they are about ("AL3
waiting"), so they need no explanation. It is two things lighter than today (the chip and the band), shorter than today,
and uses only parts the app already draws, at their own sizes and colours. On the phone the selector is at the right, as
he asked. I prefer A to B because B needs a wider selector, and to C because the head tag earns its place.

## Words

No words are added or changed. "AL2 — as issued", "Working draft — not issued", "Not yet signed", "Not yet published",
"N pending", "Signed", "Changed in" and "ALn waiting" are all as built. Two wordings are deleted: the chip "Working draft"
and the band's sentence.

## What this changes in his earlier rulings (for the host to name to him)

- "Every day heading's count stays the per-day way in" (D171, D338): on View-only Sched the "1 pending" button moves from
  the heading to the line two below it. Same button, same list.
- The "Changed in" line (D2982) gains the mark and the button on a working draft. It is built as a plain note today; the
  builder must make sure a keyboard and a screen reader still reach the button.
- Edit Schedule's day head is not touched: there "Not yet signed" stays beside the tag and the count stays in the head.
  So the two week pages would place those two marks differently. I think that is right — Edit Schedule's head is a
  toolbar, View-only's is a title — but it is a difference, and he should see it named.
- "Not yet signed" still never shows on the issued view (D97).

## Risks and the other cases

- **"Not yet published" instead of "Not yet signed":** a little wider; fits the same place. Drawn in the `A-long-*` pictures.
- **Many amendments (AL6 out, AL7 waiting):** on a phone "AL7 waiting" wraps to the second line and the marks sit beside
  it — still two lines, nothing cut (`A-long-phone-working`, `A-long-phone375-working`).
- **A published day with nothing waiting, working draft picked:** no mark, no count, no "waiting" — the screen is the same
  as the issued view except the selector's words. That is true to the facts (the two are identical then). With the band
  gone, the selector is the only sign of which view is up; I think that is enough, but it is the one place the band said
  something loud that is now said quietly.
- **A long count in the head** (a long "4 X 4", or the two-squadron count "2 (142) 6 (149)"): the phone's first line has
  about 120px spare now that "Not yet signed" is off it. If it ever wraps, it wraps the same in both views, so the
  selector still cannot move between them.
- **A never-published day** (the drafts picker): no Signed or "Changed in" line exists and nothing here applies. On a phone
  the drafts picker should take the same place as the version selector (right of its line, ⓘ after it) so the two days
  look alike. Not drawn, and I did not check that day on the app. Its own "Draft" chip and band when a stored draft is
  viewed are left as they are — the same "says it twice" question applies there and could be put to him later.
- **The band was also a colour cue.** The dashed amber box made the working draft look different at a glance. What remains
  in amber: "Not yet signed" and "1 pending", plus the dotted "AL3 waiting" and the dotted marks on the changed items
  themselves. If he misses the cue, the lightest fix is his to pick from a picture — not added here.
- **The phone's 13px drop** of the schedule below in the working view could be taken to zero only by keeping an empty
  line in the issued view, which adds height for nothing. Not recommended.
- **For the builder:** "Not yet signed" and "1 pending" take their look from the head's styles today, and the "Changed in"
  line sets its words in capitals; both must keep their own look where they land (the drawing does this by hand). The
  line's height must not grow for the button on a desktop (drawn at 23, as today).
