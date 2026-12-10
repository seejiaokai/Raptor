## Verdict: no finding

I read `raptor-port/src/ui/AskCard.tsx` whole, its style file (`src/ui/scheduler/27-ask-card.css`), `DiscardCard.tsx`, `discard.ts`, the callers that raise a card, and the changed tests. This was a read only: the export has no `node_modules`, so nothing was run and no probe scripts were written.

### What I checked and why each holds

1. **Re-placement loop: none.** `place()` runs only on mount or a change of `at`, on window resize and on any scroll. `setPos` does not re-run it (the effect's deps are `[at]`), so the 0.05 skip is not what stops a loop.
2. **Stale position from the skip: bounded, not accumulating.** The comparison is against the position last set in state, not the previous event's target. A run of small real moves is therefore caught as soon as the total passes 0.05px. Worst case the card sits 0.05px plus one layout step (1/64px) off.
3. **First placement: exact.** `p` is null so it is always set. In the measure state the card has no inline left/top and the stylesheet's `left:0;top:0`, so the frame offset is exactly the frame's origin.
4. **Read-back noise is well inside the tolerance.** The layout floors a position to 1/64px (1/80 CSS px at 125% scaling). `c.style.left` read back may also be shortened to about six significant digits (from memory of Chrome, not checked), which is under 0.005px at these sizes. Together under 0.02px, so the skip holds and no jitter re-render follows.
5. **Above/below choice cannot oscillate.** It depends only on the control's rectangle and the card's height, never on the current side. Fractional height makes the "does it fit below" test more accurate than the whole-pixel one was.
6. **Measured width and height equal the laid-out size wherever a card is drawn.** `getBoundingClientRect` would differ from `offsetWidth`/`offsetHeight` under a scale or CSS `zoom` on the card or an ancestor. I checked every case in the styles:
   - The only scales are the pressed-button shrink (on the buttons inside the card, not the card) and the drag frame's `liftIn` (never an ancestor of a card).
   - The four `zoom` rules (`.dl-box`, `.sidescale`, `#qtbl`, `.sb-main`) never contain a card; cards are drawn in the window, sheet, menu host, page or body.
   - The card itself has no transform or animation.
7. **Edge clamping, the no-control branch and the pointer are unchanged in logic.** The pointer offset is still a whole pixel, so its tip is at most 0.5px off the control's middle (it was up to 1px).
8. **Two placements before React commits are still right.** The offset is read from the page's current position and current inline style together, so it stays consistent.
9. **Tiny values are safe.** `left - ox` near zero can print as `1.7e-15px`, which CSS accepts and `parseFloat` reads back.
10. **No unit test fakes the card's `offsetWidth`/`offsetHeight`,** so none was silently bypassed by the switch.
11. **The new half-pixel test fails before the fix and cannot pass by accident.** The old code would give a gap of 9.5 (or 8.75 / 9.25 at a quarter pixel), outside its 0.05 tolerance. Its premise check (`tabBottom % 1 !== 0`) fails loudly if the injected style is lost on a reload or does not change the tab's height.

### Not findings, but worth the host knowing

- **Blurry text was not settled by reading.** I see no cause: the card is not transformed, so the browser snaps its box and glyph baselines to device pixels like any element at a fractional offset. Only a picture can confirm it: the card under a tab ending on a half pixel, in a browser started at 100% scaling, cropped to the card's words.
- **Two claims in the new code comment have no test.** One is the card hung above its control with a fractional height (the "9.3" case). The other is the card at the control's right edge with a fractional width. Only "below, fractional control edge, desktop" is pinned. Suggested test for the first: a 1536×864 screen, a control near the bottom so the card flips above, `.askcard-q{line-height:17.3px !important}` injected, then expect `|control.top − card.bottom − 9| < 0.05` with a premise check that the card's height is fractional.
- **The pressed-button shrink is a possible exposure I could not prove.** `.abtn:active` and `.nav a:active` scale to 0.97 with no transition. Every raiser I traced acts on click, after the press state has cleared, so the control is measured at full size. A future raiser acting on pointer-down would measure the shrunken control and stand about 0.45px further from a 30px-tall tab, with no rounding now to mask it.
- **Sibling tests still pass a card that is up to 1 or 1.5px out.** `e2e/msq-guard-discard-leavewar.spec.ts` (`hangOf` rounds to whole pixels; three checks allow ±1) and `e2e/msq-guard-discard-rows.spec.ts` (±1.5). They do not pass for a wrong reason, but they no longer match the "exactly 9" claim.

### Tidiness note on the changed lines (filed, not fixed)

1. **Duplicated?** Yes, in the tests. The same "card versus control" measurement now exists as `placeOf`, the new test's inline `raw`, the Undo test's `raw`, `nineUnder`, `hangOf` and `underOf`, with tolerances of a tenth-rounding, 0.05, 0.1, 0.1 and unrounded. One helper returning the raw gap with one tolerance would do.
2. **Dead?** Nothing dead. `same` is rebuilt on every `place()` call and could sit at module level beside `GAP` and `EDGE`.
3. **Harder to read than needed?** Slightly, in three places:
   - `o` is now read about 18 lines above the comment that explains its other use ("a sheet moved by a transform… where the card stands now"). A reader of the `ox`/`oy` line has to look up to find it serves both size and offset.
   - The "NOT ROUNDED" comment sits on a line that still does `Math.round(px)`; a few words saying the pointer stays whole on purpose would help.
   - The comment gives 1/64px as the reason while the code uses 0.05, with no word on why 0.05.