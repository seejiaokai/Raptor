# U6 plan red team, round 2 — Astra (gpt-6-astra, high, read-only; 2 Dec 26, on 01b1bb6a3)

Revision 2 needs three narrow corrections before building. The overall approach remains workable.

I reviewed the supplied exported copy, the revision changes, both round-1 reports, the new pictures and their notes, and the relevant existing code and rulings. I changed no files and ran no tests or browser walk. These are findings about the plan, not observed failures of a built U6.

1. **Medium — the proposed phone structure loses the Add button’s full-width layout.**

   **Where:** decision 6; Pass C1; its layout checks.

   Today, “+ Add a person” fills the phone’s row because it belongs to a flexible row. Making that row `display: contents` removes the layout that gives the button its width. The surrounding Users section uses ordinary block layout. Keeping the same document order therefore preserves the structural tests but does not preserve the button’s width or the row’s spacing.

   **Concrete case:** Hunter (142’s admin) opens Users on his phone. The builder applies decision 6’s proposed structure while retaining the existing button rules. The search and jumps can stick correctly, but “+ Add a person” becomes a short button instead of filling the width beneath them. The existing document-order tests can still pass.

   **Exact change:**
   - Add an explicit phone rule making the Add button full width, retaining its present height.
   - Assign the former row’s spacing to the new visible parts, including the gap above Add and the spacing when its form is open.
   - In Pass 0 and C1, measure those dimensions before and after the restructure, with the form both closed and open.
   - Keep those dimensions as checks when updating the drawing measurements; do not accept a narrower button as a new baseline.

2. **Medium — the hold ends on ordinary taps, although the stated behaviour is to retain it until manual scrolling.**

   **Where:** R7 point 2; Pass B’s hold tests; card B’s explanation.

   The new rule ends the hold when a finger touches the page or the mouse is pressed there. Neither necessarily scrolls it. This changes the behaviour from “until he scrolls” to “until he touches anything”.

   **Concrete case:** Hunter (142’s admin) presses Incoming and reaches the page’s foot with Incoming lit. He then taps an empty part of the page without moving it. R7 releases the hold, and the position rule lights From other squadrons. The screen has not moved and he has requested no other destination.

   **Exact change:**
   - Separate a possible scrolling gesture from an actual scrolling action. A touch or mouse press alone must not release the hold.
   - Release it for scrolling directed at the Users page; exclude typing, moving a caret, operating a control, and scrolling inside the Filter panel or the left column.
   - Let a new jump or landing replace the hold directly.
   - Add sequence checks for Incoming followed by a stationary tap, a Filter press, typing, and then a genuine page scroll. Only the last should hand control back to the position rule.

3. **Medium — a newer landing replaces the lit jump but does not expressly cancel the earlier jump’s delayed white mark.**

   **Where:** R5’s delayed mark; R7’s replacement rule; Pass B’s “landing during a run” test.

   Revision 2 introduces delayed work after a jump. It cancels that work when Users is left and tests replacement by another jump. For a bell landing during the run, however, the stated check covers only which jump is held lit.

   **Concrete case:** Hunter (142’s admin) presses Incoming, then immediately opens a bell line landing on a person in People. People becomes the held jump and the person receives the landing ring. The earlier Incoming wait can still finish and turn Incoming white, marking the destination that was abandoned. Any delayed keyboard move belonging to that earlier jump would be worse.

   **Exact change:**
   - Make each accepted jump or landing supersede all unfinished work from the previous navigation: its waiting white mark, fade and any delayed keyboard move.
   - Before delayed work runs, check that its navigation is still the newest and its target still belongs to the visible Users page.
   - A landing without a corresponding jump must also cancel the earlier work.
   - Extend the sequence tests to advance every old timer after a replacement landing. Only the newest destination may remain marked or receive the keyboard.

The other two requested judgements are:

- **Card C:** keeping the list is a sound recommendation, and the new pictures clearly show the pointer problem. Its example and stated frequency are plausible. If he chooses it, define the jump as the ordinary switch to Users followed by the jump once that page is visible. Preserve unfinished work on the other Admin page as an ordinary category switch does. Keeping the list visible must not make Users count as “shown”: that existing distinction controls when waiting requests are marked seen. Counts must follow the current squadron, the member view must hide the list, and squadron picks and bell taps must retain their existing checks. These are implementation boundaries, not additional product questions. The drawn interim can remain meanwhile.

- **Card B’s interim:** the recommended rule is now sufficiently defined by its position calculation, including short pages and reverse scrolling. Building it provisionally is reasonable as a deliberate, pictured reading. The approved landing picture establishes the highlighted destination after landing; it does not establish what happens after subsequent manual scrolling. Describe the interim on that basis, rather than treating the landing picture as proof of the whole scrolling rule. The approved-drawing rules allow a deliberate improvement to be named and shown; the owner’s choice must remain open.

For the phone’s pinned part, I found no further structural objection beyond finding 1. The revised plan explicitly covers the lost top-row measurement, keyboard clearance, Filter reach, focus order, clipping and movement beneath “Not saved”. Those remain browser proof obligations at the stated checkpoints.

Each round-1 finding, checked for whether its treatment made matters worse:

| Round-1 finding | Assessment |
|---|---|
| Astra 1 — security read | No worsening. |
| Astra 2 — priority and landing mapping | The new cancellation rule needs finding 2’s correction. |
| Astra 3 — card B’s rule | No worsening; the alternative is now defined and illustrated. |
| Astra 4 — phone fit and smoothness | No worsening. |
| Opus 1 — phone structure | The proposed repair needs finding 1’s layout rules. |
| Opus 2 — hold and white timing | The new handling needs findings 2 and 3. |
| Opus 3 — redraws and position checks | No worsening. |
| Opus 4 — bounce and leak checks | No worsening. |
| Opus 5 — scroll stopping | No demonstrated worsening; retain the browser checkpoint. |
| Opus 6 — category buttons and phone visibility | No worsening. |
| Opus 7 — card B’s interim | No worsening, with the distinction above between landing approval and scrolling behaviour. |
| Opus 8 — card A’s figures | No worsening. |
| Opus 9 — movement of Admin entries | No worsening; card C exposes the choice clearly. |
| Opus 10 — drawing checks | No worsening, provided existing dimensions are preserved as finding 1 requires. |
| Opus 11 — clipping and column scrolling | No worsening. |
| Opus 12 — keyboard destination | No worsening; old delayed moves must be cancelled as finding 3 requires. |
| Opus 13 — walk cases | No worsening. |
| Opus 14 — Display entry | No worsening. |
| Opus 15 — citation | No worsening. |
| Opus 16 — split and estimate | No worsening. |

Rulings: none this session.

Plan ready to build after these changes: yes