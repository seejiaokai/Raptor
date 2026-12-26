I read an exported copy of commit 11834c722.

I found two issues: one direct regression against the deleted-input ruling, and one gap against the failed-save promise stated in this review brief. I changed no file.

1. **[P2] A deleted input’s bell line now throws away the colour slide.**

   **Failure:** An admin slides a colour on Display without saving, then presses a bell line for an input that has since been deleted. The page and squadron stay put and “That input is gone” appears, but the colour row closes and its slide is lost.

   D3368 specifically requires this case to keep open work. This can happen to newly created and subsequently deleted inputs; it is not an old-data problem.

   **Cause:** In [topstate.ts:277](D:/raptor-work/344/bell/copy/raptor-port/src/ui/topstate.ts:277), `read()` now treats marking a line read as proof that its action went through. The vanished-target branch at line 289 calls it too, so it invokes `dropSlide()` despite deliberately opening nothing. The same mistake affects the defensive missing-target branches and a pending tap rerun after its destination disappears.

   **Exact fix:**
   1. Separate marking a notice read from completing an accepted bell action.
   2. Use the read-only operation in `lineOpensNothing` and the defensive missing-input, missing-person and missing-Plan-row branches. Preserve their existing messages.
   3. Use the slide-dropping completion only for accepted actions, including the intentional own-account action. That action is distinct from a destination that has disappeared.
   4. Add checks for a newly deleted input and for a destination disappearing while a question is pending. Assert that the row, slider values, saved colour, page and squadron remain unchanged; the notice becomes read; and the deleted-input message appears.

2. **[P2, against the brief’s stated contract] “Not saved” does not reliably stop a bell line or preserve the slide.**

   **Failure:** While viewing the person’s own squadron, leave a colour slid on Display with “Not saved” already showing. Press a live input notification for that squadron. Its page can open, marking the notification read and closing the bell list. Leaving Admin destroys the Display panel and loses the slide.

   The new own-account test also does not demonstrate a refusal: the slide stays, but the line becomes read without a Retry refusal note.

   **Cause:** [topstate.ts:477](D:/raptor-work/344/bell/copy/raptor-port/src/ui/topstate.ts:477), `lineDropsSlide()`, merely checks whether it should skip its own close. It neither refuses the press nor prevents subsequent effects. `enterForLine()` returns early for the same squadron; `ownPageRefused()` and the same-squadron page route also bypass that refusal. By the completion callback, navigation may already have removed Display.

   The new test at [msq-s3-display-doors.test.tsx:136](D:/raptor-work/344/bell/copy/raptor-port/src/ui/msq-s3-display-doors.test.tsx:136) checks only that the row remains open.

   **Scope qualification:** D2594’s full row specifically describes bell lines **to another squadron**. The brief and new test claim a broader refusal. The existing same-squadron shortcuts predate this change; the defect here is that the new implementation and test do not deliver the broader promise they claim.

   **Exact fix for the brief’s promise:**
   1. After handling genuinely vanished destinations separately, run the actual line refusal before the own-account and same-squadron shortcuts. Return immediately when refused, using the existing Retry note under that line.
   2. Repeat that check before same-squadron page/list landings resumed after Discard or another wait. Preserve the original line and its carried answers.
   3. Let accepted completion drop the slide and mark the line read together; remove the late probe that can suppress only one of those effects.
   4. Extend the failed-save test to assert unchanged page, squadron, slider values and unread status, an open bell list, and the Retry note. Include a live same-squadron input line as well as the account line.
   5. Make the supporting record explicit about this broader scope instead of attributing it solely to D2594.

I traced the production surfaces and their consumers as follows. These are source-review conclusions, not browser-pass claims.

| Surface or object | Visible gesture and result checked |
|---|---|
| Deleted or otherwise unavailable destinations | Input gone; posting person gone/deleted/placeholder; Plan row unavailable; destination disappearing during a wait. These must be distinguished from accepted actions. Finding 1 applies. |
| Own-account notification | Press its real bell-list row; intentionally stays on Display. Successful completion drops the slide. Failed-save handling has finding 2. |
| Input notifications | Deleted, approved/refused, cancelled/restored, off/on, unavailable/restored, dates, people added/removed, kind, title, remarks and renewed bid all reach the shared input route. Live destinations open Inputs and its window; missing ones take the special branch above. |
| Other notification families | Holiday → OIL list; Leave War change/open/taken-back → Leave War; posting/change/taken-back/failed → Users; SANS reminder/taken-back → SANS; squadron Plan → Users. Their completion callbacks share the new close, subject to the two findings. |
| Bell’s own taps | Access request, bug report and OIL question retain their separate routes. Ordinary list opening/closing, alert acknowledgement, Show filters and Mark all read do not constitute pressing a notification line. Display’s preview is inert. |
| Events window | Its Undo calls the shared global engine. There is no separate Events Redo button in this copy; I found no missing Redo call site there. |
| Scheduler board | Its Undo/Redo use the shared engine. They are not a separate implementation missing the new close. |
| Top bar and keys | Global Undo/Redo reach the successful-step close. The existing typed-text blur wrapper remains in front of the action. |
| Squadron menus | Desktop squadron list and phone menu reach the common pick route. Selecting the squadron already shown performs no change. |
| View switch | Name badge, phone menu and the existing Inputs switch reach the common view-switch route. |
| Discard reruns | The production Undo rerun retains the wrapped action, so success still reaches the new close. Keep editing does not run it. |
| Roles | Display is available through the existing admin/multiple-squadron conditions, including the applicable Plan-holder route. Members and single-squadron cases do not acquire a new Display entry. |
| Colour state | Sliders write local preview state. Save/Reset write the person’s saved colour settings. The new close only clears local state. Row swatches and the real bell continue to read saved colours; the preview receives the temporary override. |

The remaining scenarios I ranked, after the two findings, were:

| Setup and press | Expected result; observation that would disprove it | Review result |
|---|---|---|
| Slide a colour; press Undo or Redo for a step that stays on Display | Step succeeds, row closes, saved colour remains. A surviving slide or changed saved colour disproves it. | No missing successful-step close found. |
| Slide; press Undo at an unavailable step or the OIL boundary | No successful step, no new slide close. | No unconditional close found. |
| Slide; encounter Discard, then Keep editing, or Tracker’s question, then Stay | No accepted action and no new close. | No premature close found on these guarded paths. |
| Slide; answer Discard and complete the action | Close happens on the resumed action, without asking about Display itself. | No missing production rerun found. |
| Slide; pick another squadron or switch view with an existing failed save | Refusal precedes closing; Retry guidance appears. | No new gap found in those shared routes. |
| Closing starts a save which then fails | Landing stops; already-closed work stays closed, as D3368 permits. | No new reversal of that ordering found. |
| Save a custom colour, slide again, then complete a door | Last saved custom colour survives. | No write or reset introduced by the close. |

I checked the guard registration and found no accidental form classification: Display does not contribute boxes to the Discard question. I checked the named closer and found no call that would close another Admin form, clear the bell list, or alter Tracker edits merely because it drops the colour slide. The wider door still performs its existing authorised closing.

I checked Escape, row switching, row closing, leaving Display, Save and Reset and found no changed behaviour in those existing handlers. Save/Reset remain outside Undo. Their existing focus handling is unchanged. I did not verify focus after the new closes in a real browser, so keyboard behaviour on Safari is not cleared by this report.

For the changed-lines tidiness check:

- **Duplication:** Display and Users both install the same named closer. This is redundant registration, but I found no competing implementation or different callback.
- **Untrue names/comments:** The new “line went through” comment wrongly equates every read-mark with successful completion—finding 1. The failed-save test title claims a refusal its assertions do not establish—finding 2. The existing “form” closer name now also covers a non-form Display row.
- **Uncalled code:** I found no newly added unused helper or unregistered guard row.

Verification was limited to source tracing and an in-memory execution probe of the changed notification handler with dependencies stubbed. That probe confirmed the deleted-line close and the own-account read-mark under failed save; it was not an integration test. This exported copy has no installed application dependencies, so I did not run its test suite or a browser walk. I read no other reader’s report and made no commit or push.

Rulings: none this session.