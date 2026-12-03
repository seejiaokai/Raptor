CODE-READ-Astra

Read-only review of the exported copy at `D:/rc233c`. **Three P2 findings.** No files changed. These are code-and-cascade findings; browser reproduction remains owed. Dependencies are absent from this copy, so tests were not run. I did not consult another reader’s report or the walk’s report.

1. **P2 — Cancelled request names still lose their strike.**

   **Where:** [14-input-editors.css:155](/D:/rc233c/raptor-port/src/ui/scheduler/14-input-editors.css:155), and the new band rule beside `.inp-cx` in [12-schedule-editing.css:148](/D:/rc233c/raptor-port/src/ui/scheduler/12-schedule-editing.css:148).

   **Failing test first:** Through the controls, cancel an accepted activity request, expand Personal Inputs, and hover its name. Assert that the red strike remains alongside the click underline. Then reject that request from the programme and file it under Unavailable on a published day. Check its name while waiting, after publication, and after another amendment, on both week pages and both board modes.

   **Failure:** The unmarked Personal Inputs name loses its strike when hovered. A marked Unavailable name loses it while waiting and while its amendment is newest, even without hovering.

   **Cause:** These names carry `.inp-cx`; their rows deliberately do **not** carry `.cx` (`html.ts`’s input-group builder and `board-html.ts`’s `sbInpRow`). The new strike band requires a `.cx` ancestor and never reaches them. The hover shorthand replaces `.inp-cx`’s `line-through` with `underline`; the amendment rules likewise beat `.inp-cx`.

   **Fix:** Include cancelled request names in the independent cancellation-decoration mechanism. Keep their red strike separate from both the click hint and amendment underline, without fading or striking the rest of their request row.

2. **P2 — The strike band replaces an emptied flight remark’s amendment mark.**

   **Where:** [12-schedule-editing.css:148](/D:/rc233c/raptor-port/src/ui/scheduler/12-schedule-editing.css:148), conflicting with the empty-remark rules in [04-pucks-sections.css:788](/D:/rc233c/raptor-port/src/ui/scheduler/04-pucks-sections.css:788).

   **Failing test first:** Publish a flight with a nonempty remark. Cancel its aircraft and erase the remark through the board. After leaving the box, assert that its grey hint remains and its background contains the short **amendment-coloured dotted mark**, 1.5px thick. Publish the amendment and require the corresponding solid mark. Repeat on the read-only board.

   **Failure:** The empty remark instead gets a red band across the box. Its short dotted or solid amendment mark disappears.

   **Cause:** The board draws this as `textarea.nts` inside `.sb-line.cx`. Both decorations use `background-image`, `background-size`, and `background-position`. The new cancellation selector has greater specificity than the empty-remark selectors and replaces their background with the full-width red gradient. It applies even though there are no words to strike.

   **Fix:** Exclude empty/hint-only boxes from the cancellation band and retain their existing amendment background. Apply the cancellation strike only to actual text; if two backgrounds are needed elsewhere, compose them explicitly rather than replacing one.

3. **P2 — Wrapped cancelled names get one box-wide band, not a strike through each line.**

   **Where:** [12-schedule-editing.css:150](/D:/rc233c/raptor-port/src/ui/scheduler/12-schedule-editing.css:150); `.ntx` is explicitly `inline-block` at line 48.

   **Failing test first:** Give a Common Programme item a name that wraps onto two lines at phone width. Publish, cancel through CX, and inspect the name while waiting and once published. Assert from rendered pixels that **each text line** has a red strike through its letters, alongside its amendment underline. Cover a wrapped board flight remark too.

   **Failure:** The new background draws once at 55% of the entire name box’s height. With two lines it can sit between them; with more lines it crosses only part of the text. It also spans the box’s width rather than stopping with the words.

   **Cause:** `background-size:100% 1px` positions one band against the whole element. `box-decoration-break:clone` does not make the internal text lines of an inline-block or textarea into separate background fragments. Its cloning applies to fragmented boxes. [CSS fragmentation specification](https://www.w3.org/TR/css-break-3/#break-decoration).

   **Fix:** Use a text-level cancellation decoration independent of the amendment decoration—for example, an inner inline text wrapper for rendered names. Textareas need a solution that follows their actual text lines. A single percentage-positioned background cannot satisfy this contract.

**Tests:** The three additions are useful narrow regressions, but do not establish the full ruled behaviour.

- The hover test manually substitutes amendment attributes on one request button per screen. It checks line/style only, not actual amendment transitions, cancellation, focus, touch, or painted colour. The board’s filter also brightens the underline; unchanged computed colour alone would not prove unchanged painted colour.
- The thickness test clears the remark through `txtSet`; only the area is cleared with real keys. Signing and publication call exposed functions. It covers two box types, not the full set.
- The cancellation test presses the real CX controls, but checks only one Edit Schedule name and whether its background contains red. That passes with a misplaced band and misses both omitted request names and overwritten empty marks.
- These tests use the desktop viewport and the configured Chromium project. They provide no WebKit rendering evidence.

**Considered and left:** The new 1.5px selector outranks the ordinary word rules and leaves nonempty words at 1px. Its thickness alone does not revive a never-emptied `.alnemp` mark. Stores use a separate empty marker already drawn at 1.5px. Ordinary older/pending request attributes include the `data-alc`/`data-aln` attributes the hover exclusion checks. No separate defect was established for those cases.

**TIDINESS — recorded here, not fixed:** The cancellation leaf-selector list is repeated between the original strike and new band, creating another place for coverage to drift. The comment claiming `clone` carries the strike across wrapped names is misleading. No unused newly added rule was established.

Rulings: none this session.