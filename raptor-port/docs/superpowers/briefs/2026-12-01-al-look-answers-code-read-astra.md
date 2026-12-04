CODE-READ-Astra

Read-only review of the exported copy at `D:/rc232`; no git history was available. Three findings, ranked below. No files changed.

1. **P2 — Focusing a marked puck does not announce its amendment.**

   **Where:** [html.ts — `puck`, `slotCell`, `lSeat`, `alSaid`](/D:/rc232/raptor-port/src/ui/html.ts:640); the corresponding seat builders in [board-html.ts](/D:/rc232/raptor-port/src/ui/board-html.ts:360).

   **Failure:** Change an occupied seat on a published day, then Tab to its puck on either week page or the board. The amendment wording is absent from the focused puck’s accessible name and description. This affects waiting, newest and older marks.

   **Cause:** Keyboard focus lands on the inner `.puck`. The new `.alsr` is its sibling, outside that focusable element, with no `aria-describedby` connection. Reading through the whole page can encounter the separate words, but focusing the puck does not associate them with its name. The new tests inspect the sibling’s text, not the focused element’s accessibility information.

   **Fix:** Associate the amendment wording with the actual focus target, preserving its existing name and warning information. Ensure continuous reading does not announce it twice. Test the focused puck’s accessible name/description as well as page reading.

2. **P2 — Emptied text and stores places still lack the promised spoken wording.**

   **Where:** [html.ts — `storesGone`](/D:/rc232/raptor-port/src/ui/html.ts:1127), [`ted`](/D:/rc232/raptor-port/src/ui/html.ts:1570), area/time builders; [board-html.ts — `boxHTML`](/D:/rc232/raptor-port/src/ui/board-html.ts:415).

   **Failure:** On a published day, remove all a jet’s stores, clear its area, or erase a remark. These places retain their amendment marks, but do not receive “Empty, changed…” wording. The stores place is explicitly hidden from screen readers. Publishing the amendment, or making it older, does not close this gap.

   **Cause:** The D3066 additions cover emptied crew places. The other emptied-place builders never call the spoken-word helper or provide an equivalent accessible description.

   **Fix:** Extend the empty-place wording to these builders, using the effective amendment that each place actually draws. Keep the words outside editable values and elements whose marks depend on `:empty`; adding a child there would affect editing or remove the visual mark. Cover waiting, newest, older and historical views.

3. **P2 — ALL / ALL AVAIL retains and announces amendment marks in OIL Earn.**

   **Where:** [board-html.ts — `sbProgPanel`](/D:/rc232/raptor-port/src/ui/board-html.ts:234) and [`sbSeat`](/D:/rc232/raptor-port/src/ui/board-html.ts:334).

   **Failure:** Change a Common Programme seat to ALL AVAIL on a published day, publish AL1, then open OIL Earn. Its corner mark remains and the new wording says “changed in AL1”, although D3019 requires names and badges to remain unmarked in this view.

   **Cause:** The OIL branch handles ordinary people only. Placeholders fall through to the ordinary amendment-marked seat builder. `oilRowPeople` preserves placeholders, so this route is reachable.

   **Fix:** Suppress the amendment attributes and spoken amendment text for placeholders in OIL Earn, while keeping their count and earned-leave information. Add a marked-placeholder test; the current spoken-word tests reset OIL mode but never exercise it.

**TIDINESS — filed here, not fixed**

- **Repetition:** The number/silent-alternative declarations repeat for seats and emptied places. A shared content-only rule could reduce duplication while preserving the drag veil’s seat rule and the fallback declaration.
- **Misleading comments:** `alSaid`’s comment implies all OIL-mode seats are unmarked; finding 3 disproves that. “Never read twice” also needs the documented browser-support qualification.
- **Unused code:** No unused addition identified.

**Checks:** Source review plus isolated, in-memory execution of the existing Common Programme and emptied-stores builders confirmed findings 3 and 2’s stores case. Dependencies and the built app are absent, so unit tests, browser checks and actual screen-reader speech were **not run**. The CSS fallback retains the number; the board already uses a 1.5px emptied-time mark, and View-only Sched deliberately has no missing-time outline.

Rulings: none this session.