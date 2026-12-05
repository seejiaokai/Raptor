**Astra — read an exported copy of 54edf78f4**

**Result: one confirmed code finding, P2.** No files changed. This is the code-read portion of a FULL check, not a completed browser walk or merge approval. I did not open the handoff, walk reports or another reader’s report.

**1. P2 — the bell’s refusal message can attach to the Display preview instead of the line pressed**

An admin who can use Display is affected on **every Admin section**, because the hidden Display panel remains mounted.

Concrete sequence:

1. Sign in as an admin holding Plan of another squadron.
2. Have a recent, actionable bell line from that squadron among the newest five notices.
3. On Admin → Display, make a colour change while the failed-save test switch is active, producing the “Not saved” band.
4. Open the real bell and press that other squadron’s line.
5. Repeat with another Admin section selected, so Display is hidden.

The refusal should appear beneath the **real bell line**, or beneath its list when space requires. Instead, its positioning code selects the duplicate line inside the preview. With Display visible, the message follows the preview’s position; with Display hidden, it falls back to the page’s foot.

Cause:

- [BellPreview](/D:/wt/c299-read/raptor-port/src/ui/topbits.tsx:149) reuses `BellLine`, including its `data-testid="bell-line-…"` identifiers and `.bell-list` class.
- [AdminPage](/D:/wt/c299-read/raptor-port/src/ui/AdminPage.tsx:407) keeps that preview mounted while other Admin sections show.
- [lineEl and noteAtFor](/D:/wt/c299-read/raptor-port/src/ui/guardnote.ts:32) search the whole document. The preview precedes the real bell, so both the line lookup and list-boundary lookup find it first.

**Proof:** an isolated DOM check executing the production positioning lookup returned the preview for both lookups while the real matching bell line existed later in the document. Full-browser positioning remains to be reproduced.

Exact fix:

1. Add one helper locating the real `[data-testid="bell-list"]`.
2. Make `lineEl` search for the escaped line identifier **inside that element**.
3. Make `noteAtFor('line').inside` return that same real list.
4. Add regression cases with Display visible and hidden, and with the pressed notice inside and outside the preview’s newest five.
5. In the browser, assert that the refusal belongs beneath the real line/list and that the refused navigation leaves the line unread.

This needs no change to the refusal’s words or rules.

**Coverage and explicit negatives**

“Checked” below means source inspection unless a probe is expressly named.

| Object or surface | Where its sign and gesture belong | Result |
|---|---|---|
| Scheduler Board’s bell | Board’s bell button opens the shared list; saved colours appear there | I checked the separate opener and found no missing colour renderer. |
| Ordinary top-bar bell | The same list serves schedule, Inputs, Quals, Leave War, Tracker, Help and Admin | I checked the shared mounting and found no separate renderer left unchanged. |
| Squadron-source numbers | First number column, using that viewer’s saved colour | I checked `NumCol` → `SqnBox` and found no missing colour lookup. |
| Named person’s home number | After the name on qualifying Plan lines, using that home squadron’s colour | I checked `AfterName` → `SqnBox` and found no additional fault. |
| Own-account lines and one-squadron cases | Existing number exceptions remain; deferred one-squadron home numbers excluded | I checked these branches and found no BL2 regression. |
| Show buttons | Saved colour when multiple squadrons are on; approved grey/off and single-on appearances retained | I checked the colour lookup and found no additional fault. |
| Unread dots and read lines | Dot remains blue; reading a line does not remove its squadron colour | I checked the separate styling and found nothing wrong. |
| Display entry | Admin’s final category, only when its squadron section applies; phone category and back navigation included | I checked eligibility and category fallback and found nothing wrong. |
| Display rows and controls | Home first, then number; switched-off squadrons retained; row opens Colour, Brightness, Save and Reset | I checked the list and handlers and found no additional ruled failure. |
| Preview | Draft colour before Save; other colours remain saved/default; no working notification gestures | I checked its colour context and `inert` boundary. The positioning collision is finding 1. |
| Other squadron badges | Help reports, Users and sign-off surfaces retain grey numbers | I checked that BL2 does not apply its colours to these surfaces and found nothing wrong. |
| Other overlays | Real bell, refusal note, Board Escape and keyboard handling | I checked selector consumers. The Board does not retain this preview after leaving Admin; no second confirmed fault. |

**Writers, readers and downstream behaviour**

- **Personal storage:** I checked both Save and Reset, settings-row registration, command registration, the shared-storage classification and table mapping. I found no missing registration. Colours belong to the person across squadron switches, not to the currently selected squadron.
- **Permissions:** I checked command ownership and the row guard before role shortcuts. I found no additional defect. Isolated execution accepted an own-row write and rejected another person’s row, the wrong command, an unknown squadron, malformed colours, deletion of the whole row and a system write. An empty row after Reset was accepted.
- **Roles:** I checked master admins, ordinary admins with Plan, single-squadron admins, members and pending users. I found no unintended visible Display door. No scheduler-without-admin scenario was used.
- **Colour precedence:** I checked preview override → personal choice → starting colour, including missing squadrons. Executed probes passed.
- **Reset:** I checked removal of just the selected personal override and preservation of other squadrons’ choices. Executed probes passed. The disabled-button choice is discussed below.
- **Undo/Redo:** I checked `display.colours` in `NOT_STEPS` and the timeline’s early return before recording an entry. I found no additional fault in that path. An end-to-end sequence with an existing Undo and Redo history was not executed.
- **Starting colours:** I checked the saved-slot reader and Reset’s fallback to it. I found no BL2 change that reassigns a starting colour on renaming or adding another squadron. The deferred palette and master-admin picker were excluded.

**Ranked failure scenarios for reproduction**

| Priority | Setup and action | Expected result; observation that disproves it |
|---|---|---|
| 1 | Failed save on Admin; press a recent other-squadron bell line, with Display visible and hidden | Refusal beside the real bell. Preview anchoring or page-foot fallback disproves it. **Confirmed lookup defect.** |
| 2 | Save a custom colour, slide again without saving, press Reset, then reload | Starting colour immediately and after reload; other squadron choices unchanged. Any return to the custom colour disproves it. |
| 3 | Make an ordinary undoable edit; save/reset colours; Undo, then save another colour and Redo | Undo/Redo still act on the ordinary edit; colours remain as last saved/reset. A colour step or lost Redo disproves it. |
| 4 | Save one admin’s choices; sign out, sign in as another, then return to the first | Separate personal choices survive. Cross-person colour changes or loss on reload disproves it. |
| 5 | Use three squadrons; switch between zero, one and multiple Show buttons; inspect ordinary, Plan and own-account lines | Approved number/colour exceptions hold; unread dots stay blue. A wrong squadron colour or recoloured dot disproves it. |
| 6 | Create a squadron, customise it, Undo its creation, save another colour, then revisit the creation through Redo | No invisible squadron blocks later saves; existing choices remain intact. A refused unrelated save disproves it. |
| 7 | Lose the Plan right that made Display applicable while its row is open | Entry and unusable panel disappear through the current eligibility checks. A remaining usable control disproves it. |
| 8 | Move sliders through hue changes and both brightness ends; Save, reopen and Reset | Draft, saved bell and preview agree; selectable colours meet the chosen contrast threshold. A mismatch or sub-threshold selectable colour disproves it. |
| 9 | Click and keyboard through the preview, then open the real bell | Preview changes no Show settings, read marks or navigation. Any such mutation disproves it. |

**Open readings — not counted as defects**

| Reading | Verdict |
|---|---|
| Brightness stops at 88% lightness | **Owner’s to decide.** Readability is supported by the calculation; choosing 88% to preserve colour distinction is not established by “too pale to read.” |
| Every listed squadron appears switched on in the preview | **Owner’s to decide.** The implementation does this, but its notices remain filtered by the actual Show choices. It therefore previews colours without representing a fully switched-on bell’s contents. |
| Escape, another row, closing the row or leaving the page discards an unsaved slide | **Owner’s to decide.** The code implements the stated behaviour; the brief explicitly leaves this reading open. |
| Save disabled until the colour changes | **Owner’s to decide.** More precisely, Save requires a moved slider whose resulting colour differs from the opening value. |
| Reset disabled while the displayed colour equals the start | **Owner’s to decide, with a concrete consequence.** On the fourth starting colour, save Brightness at 39%, then slide it to 56% without saving. The draft returns exactly to the start and Reset becomes disabled, although the saved colour is still different. Leaving then restores that saved colour. This sequence was confirmed with the production colour functions. |
| Display lists Show-eligible squadrons | **Supported by the approved list scope.** It is not a list of every squadron number that might appear incidentally as someone else’s home badge. That distinction should remain explicit when explaining “his bell.” |

I did not report the deferred squadron-pick/view-switch/bell-line/Undo/Redo draft handling, revised starting palette, master-admin starting-colour picker or one-squadron home-number work.

**Checks and limits**

Executed without creating files:

- Production colour-function probes for personal isolation, preview precedence, Reset preservation and missing-squadron fallback.
- **99,774 slider positions**, covering every integer hue at the first eight starting colours’ saturations. All met the code’s 4.5 contrast threshold; minimum measured **4.500055**.
- Isolated production ownership-guard checks.
- The DOM lookup reproduction for finding 1.

I read the changed test file but did not run the application’s unit suite, build or browser walk. The isolated probes do not establish browser layout, durable reload behaviour or complete command-layer integration.

**Tidiness note — filed here, not fixed**

- **Duplication:** Save and Reset repeat the filtering of saved colours to existing squadrons. Display also duplicates the bell’s small colour-style helper.
- **Untrue wording:** the changed UI contract still says Reset is unbuilt; the changed schema row says only Save writes colours, although Reset now does too. Update both to describe the implemented Reset command.
- **Unused code:** I found no newly added, uncalled function or abandoned control in the changed lines.

**Rulings: none this session.**