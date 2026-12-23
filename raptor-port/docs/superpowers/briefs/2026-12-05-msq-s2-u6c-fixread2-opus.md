Claude Opus 5.5 (claude-opus-5-5) — fresh, blind read of the fixes' second round (READ-FIX248.patch, c656af4e2 → 92e569860)

(Saved by the host, chat 248, from the reader's final reply; its proof files stay in its copy,
`D:/cx/u6c-fix2-opus/raptor-port/src/ui/zz-fix2-opus-proof-{1,2}.test.tsx`, all passing.)

## Verdict
**No findings.** No failing test could be built for any of the five changes; the card test file passes whole (29 of 29);
the reader's proof files pass and confirm the negatives below.

## Explicit negatives
- **Change 1 (a press's run rests on a scrollend only once its heading has arrived) — never a run that never rests.**
  Every scroll of the run restarts the 120 ms clock and that clock rests any moved run (`quiet`); the 1.5 s clock rests
  one that never moved (`late`). A heading that cannot reach its line (125% rounding past 2 px, a phone's stop line, a
  page that grows or shrinks during the glide) still rests 120 ms after the last scroll — proof 1 test 1: heading 574 px
  short, scrollend ignored, white at 120 ms, a later scroll ends the hold. A heading gone: `el` null, rests as before.
  WebKit (no scrollend) and less motion unchanged. Cost, needing a real browser: where the heading misses its line by 2 px
  or more the white comes 120 ms after the glide's last step, not at the scrollend; inside those 120 ms a scroll with no
  wheel, finger or key is still the run's own — as before any run rests.
- **Change 2 (the slide's note by frames) — sound.** The scroll steps run before the frame's animation callbacks, so
  frames 1 and 2 cover the slide's events whatever the wall time; the identity check stops an older expiry clearing a
  newer note; a hidden tab leaves the note until the next scroll, harmless.
- **Change 3 (the pick's top asked again gives way) — listeners never outlive the effect** (each re-run calls the
  previous stop). Leftover: a jump press cancelled the frames but left the three listeners (tidiness). Any key — a
  letter typed in the search box — cancelled it inside the two frames (proof 1 test 2; judged not reachable by hand).
  The listener's idea of "his input" was broader than the jumps' own (keys that scroll, wheel or touch aimed at the
  page). A keyboard pick and a ☰-menu tap do not cancel themselves.
- **Change 4 (a jump cancels the open row's waiting scroll)** — never cancels one to keep: `openFold` is reached only
  from a jump's press; the box emptied by hand with no jump still asks the row (pin "D3098 unchanged" passes).
- **Change 5 (`heldPart` only where the open row is in another squadron's fold)** — no missed case: `heldPart` is read
  only for folds drawn from `view.folds`; proof 2: Raven's row open under 149's Outgoing, "mako" typed (149's fold not
  drawn), cleared — folding Outgoing closes the row. A Filter tick reasoned, not tested.

## Could not check
Real-browser timing (when Chromium fires an instant scroll's scrollend; whether the glide lands within 2 px at 125%;
whether his iPhone's Safari has scrollend); the Filter-tick variant of change 5 beyond reasoning.

## Tidiness (filed, not fixed)
1. The pick's listeners stayed on after a jump press cancelled its frames. 2. The pick listener's "his input" differed
from the jumps' own. 3. `onEnd` has two stacked comment blocks. 4. With a hidden open row in another squadron's fold the
whole list can be built twice in one draw (`heldPlace`, `heldPart`). 5. `UsersPanel` calls `cancelAnimationFrame`
directly where `UsersJumps` has `noFrame`.

(Host, chat 248: points 1 and 2 — and Astra's round-2 Finding 1, the same — fixed red first: the pick's "his own scroll"
reads the jumps' rule, `atPage` and `keyScrolls`, and a jump press's stop takes the listeners off; test "round 2: 149
picked mid-glide, a letter typed …".)
