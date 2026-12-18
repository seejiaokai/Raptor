# Fresh Fable design check — the traffic dot and its plan (chat 287, 5 Dec 26)

Model: Fable 5.2 (`claude-fable-5-2`), a fresh helper, blind to the evidence sheet, the walk reports and every other reader.

Method: the `impeccable` skill's critique way of working, in one context (I am already the helper, so its two
sub-assessments were not split). Its detector on `src/ui/Modals.tsx`: 0 findings. No live browser: judged from the walk's
pictures (`docs/img/handpass/2026-12-05-traffic-dot/rewalk/`), the look page, the built styling and the hover words in
`src/engine/trafficmarks.ts`. Its scoring table and closing questions are left out: the brief sets this report's shape.

## Verdict

**Mostly yes.** The dot is a good idea and is built faithfully to D3279: the list closes up, the mark sits exactly
where the line stood, it costs no height where a scheduler types, and it reuses the amendment colours instead of
inventing a new one. On an iPhone it reads cleanly. Two things stop it being fully right: the dot says *where* a line
went but nothing on screen says *what* went, and at a desk the hollow "waiting" ring is hard to tell from the filled
"out" dot. The plan is sound in its engine and window work but its top half still describes the replaced design.

## Points

1. **The dot cannot say what was removed — his call.** `X12-P-s3-view-only-issued-built.png`: a member sees a lemon dot
   between the TANKER and the TRAINER and learns "AL1 took something out here", never that it was the helo. His stated
   purpose (D3279) is "which line changed"; for a removed line the window answers only half. The dot also carries hover
   words in the code ("Changed at AL1" / "Edited — goes out as AL1"), but the styling switches the pointer off on it, so
   they never show, and they say "changed", not "removed". Recommend: the dot answers as the change bubble already does
   (D105: hover on a desktop, tap on a phone) with one line, "Removed in AL1: 1 X HELO / …", the words taken from the
   versions the day already keeps (nothing new saved, point 5 of D3279 holds). New words and a new bubble are his to see
   first (D1625, D2441). Contradicts no ruling; it goes past "no box and no ✕" only in adding a tap, so it is his.

2. **Ring against dot at a desk — change, drawn for him first.** `X14-D-z100-typing-window.png` and
   `X14-D-z100-typing-standin-hollow.png`: at 100% the 6px ring with a 1.5px line leaves a 3px hole; it reads as a
   dimmer dot, not a ring. The scheduler's question at that moment is "has this gone out yet?", and the changed lines
   beside it answer it plainly (dotted against solid). On his iPhone (`X1-P-2-wait-edit-zoom.png`) and at 125%
   (`X14-D-z125-read-working-window.png`) it holds. Recommend the ring's line 1px (a 4px hole) with the size kept, since
   the typing list's gap is exactly 6px. Guide §9 lesson 54 (a state stands out at a glance) and §6 (125% and iPhone are
   not the only sizes). The 6px is look-only under D3279, so the new ring is shown to him at 100%, 125% and iPhone size.

3. **All lines removed reads as "…" — his call (see card D).** `X12-P-s4-all-removed-view-built.png`: three filled dots
   over "No traffic booked." look like an ellipsis or a loading mark. `X12-P-s4-all-removed-typing-waiting-built.png`:
   three rings hang indented over "No traffic booked yet — add a row.", where "yet" is no longer true and the dash
   meets D834. The words are needed (bare dots would be worse). Recommend, drawn first: with no line left the dots start
   at the sentence's left edge, and the typing list's sentence loses "yet" and its dash ("No traffic booked. Add a
   row."). A reword of built text, so his (D726, D808).

4. **Dot against the list's own bullets — keep.** `X1-D-8-out-view-issued.png`, `X6-D-member-mon-w2-top-and-after-wrap.png`:
   the dot is the same shape and nearly the size of the cyan bullets, one step to the right, and can read as a
   sub-bullet. The colour and the empty space after it carry it, and "a bullet with no line" is close to what it means.
   It is his idea and his look-only place; I would not move it.

5. **Newest and older dots look the same — keep.** Lesson 150 wants the newest amendment to draw the eye, and a changed
   line does that with its solid line; the dot does not. D3279 says so on purpose ("newest or older alike, its colour
   saying which"). A tension with the guide, settled by his ruling.

6. **A long run of dots — keep.** `X22-P-4-AL8-out.png`: eight dots in one gap look like confetti, and AL7 and AL8 are
   the same pink with no number to tell them apart. Rare, and D362 / D2982 rule the shared colour. Point 1's bubble would
   answer it.

7. **The read list's thin row — keep.** On View-only the list does not quite close up: each run of dots adds 10px
   (`X6-D-member-mon-w1-run-of-two.png`). Ruled look-only, and right: a wrapped line leaves no gap to sit in.

8. **The dot fills the whole gap between two boxes — keep.** `X1-P-2-wait-edit-zoom.png`: it touches the box above and
   below. Tight, but it lands in the rounded corners' free space and steals no height; point 2's thinner ring lightens it.

9. **Seen beside it, not this job — file.** `X12-P-s1-two-amendments-built.png`: on a phone each typing box cuts its
   line at the right edge ("0930I…"), hiding the time, the fact a traffic line exists for. Built before this work.

10. **For [TRAFFIC-DRAG] (D3282) — his call then.** Once a moved line also leaves a dot, a dot means "removed" or "moved
    away" and the eye cannot tell which. Point 1's line ("Moved in AL2" / "Removed in AL2") becomes necessary there.

## On each open card

- **H — agree, keep.** The window should show the list as it is; AL1's dot still shows on a look back at AL1. The one
  odd case (put back at the very bottom keeps the dot) follows from matching in order and is honest.
- **C — agree with A, match to the most alike old line.** As built, the commonest pair of edits (remove one, re-time
  its neighbour) moves the ring to the wrong gap on a record members read. A is a small engine change and saves nothing
  new. Say plainly on the card that it is still a best guess, and fix the tie rule in a test. Not C: it breaks point 5.
- **B — agree, keep.** One swap inside one amendment is one change (D3279 point 1). Its cost, worth one line on the
  card: the member never learns a helo was there.
- **D — agree, keep the words;** hiding them leaves bare dots. But see point 3 for the dots' place and "yet".
- **F — agree, keep.** It matches H: each mark says what that amendment did. "No mark" would hide that the times moved
  twice.

## On the plan

- **Its head is the replaced design.** The title, "The rule", reading 2, "How (the window)" and the first two build
  states describe D3278's kept struck row (34px, bullet, short mark, "a later amendment fills it"). The truth is only in
  the last section. A builder reading top-down builds the wrong thing; D3244 wants the rule stated whole as it now
  stands. Rewrite the head to D3279 and move the D3278 text whole to the archive.
- **It contradicts itself on speed:** "remembered once per day and face per paint" (How) against "no memo, worked out
  each paint" (chat 273). Say which is built.
- **It misses:** card C's matching change if he picks A (the published record: tests first, the removed-line scenarios
  re-walked); the dead and wrongly worded hover line on the dot (point 1); the ring at 100% (point 2), which the drawing
  check should measure at 100% as well as 125%; the note for [TRAFFIC-DRAG] (point 10).
- **Not over-built.** Writing marks onto the boxes in place is the right price for keeping the caret.
