Astra’s scenario report for **e06c78840**: **40 scenarios, ranked in execution order**. This is scenario design only. I changed no files, reviewed no implementation for faults, and ran no walk or tests.

The checkout initially matched the requested commit. It advanced during reading, but the only change was the host’s evidence sheet, which I did not open. The sources used below were unchanged. I saw the startup handoff, including the builder’s stated readings; I saw no other designer’s scenario report. No compaction occurred.

**Sources and setup**

“Plan” below means the named build plan, §19.13 and §21.3. “Step 0” means the brief’s designated specification, particularly F2 and F6–F8/F12. Later rulings override both. I opened the three approved Display drawings and ran the readings listing.

The seeded identities are:

| Person and role | Sign-in | Setup needed |
|---|---|---|
| Saber [142’s master admin] | `ad` / `a` | Can administer every squadron |
| Hunter [142’s admin] | `ad2` / `a2` | Give Plan of 149 through Admin → Users |
| Kestrel [149’s admin] | `ad9` / `a9` | Initially only 149’s bell |
| Osprey [149’s member] | `us9` / `us9` | No Display entry |
| Ranger [142’s member] | `us` / `us` | No Display entry |

The base seeds contain 142 and 149, **not 150**, and no additional grants. Create 150 through **+ New squadron**, choosing an eligible first admin. Give Hunter View of 150 to distinguish “can see its schedule” from “can show its bell.” For three-squadron editing cases, give him Plan instead. Make these states through visible controls; the three-squadron test fixture is a reference for the world, not proof of a browser walk.

**D** means desktop **1536×864**. **P** means phone **402×874, WebKit**. Each scenario names its required sizes. Capture the visible result; on P capture immediately after the tap and after settling. A RECORD case never becomes PASS merely because it matches the builder’s reading.

**Readings adjudicated**

| Reading | Decision and consequence |
|---|---|
| “Shows” means **can show**, regardless of Show switches | **Supported.** The page approved by D2731 Q2 explicitly says this, including Hunter with only 142 switched on. This need not remain an open interpretation. |
| “Every squadron he could show” includes switched-off squadrons | **Supported**, D2731 Q3b. It excludes a squadron held through View alone. Home first, then number: D2730 Q1. |
| Brightness stops at precisely 88% lightness | **Owner’s to decide.** D2652 requires a readable range; it does not select 88%. Measure readability separately from judging that endpoint. |
| Preview shows every eligible squadron as on | **Owner’s to decide**, explicitly open on D2639. Compare with the real bell when one, several and no switches are on. |
| Preview is inert | **Owner’s to decide.** The drawings include Show and Mark all read, but do not settle whether they work. Inertness must not be passed as a ruled requirement. |
| Unsaved slides disappear silently on Escape, another row, closing the row or leaving Display | **Owner’s to decide**, explicitly open on D2639. A blanket “always discard silently” also cannot override D3349’s later protection for two changed boxes. Whether two sliders count as those boxes remains an interpretation requiring a decision. |
| Save is disabled until the colour changes; the row stays open after Save | **Owner’s to decide.** Save’s purpose is settled; these particular control states are not. |
| Approved blue remains unchanged until a slider moves | **Supported for preserving the approved blue**, D3327. Precisely when touching a slider converts it into the constrained range is **owner’s to decide**. Merely opening its row must not silently save a different colour. |
| Two columns begin at exactly 1100 pixels | **Owner’s to decide.** Beside on the supplied desktop drawing and below on the supplied phone drawing are supported; that breakpoint is not. |
| “Starting colour” can never change | **Contradicted as an absolute.** D3328 preserves the assigned start; D3331 permits a master admin to change it later. That new control is separately filed and not part of this BL2 build. |
| “His bell” means only the ordinary shell bell | **Contradicted.** A personal colour must also reach the board’s bell and other copies of the same bell. Display’s preview must use that person’s colours, subject to its open filtering reading. |
| “His bell” implies saved personal colours already synchronise between devices | **Unsupported.** Common starting colours across devices are ruled; this local-storage build does not provide shared-device saving. |
| Preview means precisely his newest five real lines, including an empty preview | **Owner’s to decide.** That is the documented implementation choice, not a promise in D2639. |
| One squadron shown means no number of any kind | **Contradicted by the specific D3326 exception:** a named outsider still wears his home number. D3327 retains the absence of ordinary line-prefix numbers and the single active Show button’s light blue. |

Reset timing and a squadron pick with an unsaved slide remain **RECORD only**, as the brief requires. D2825 supersedes the old blanket refusal; D3349 subsequently adds the two-box discard question. Neither permits treating an unanswered Display-specific choice as settled.

The readings listing found two open records for the named Display files, D2639 and D2652. The broader ruling query also listed D2730’s unrelated Users-form interpretation; it supplies no Display expectation.

**Coverage inventory**

These are required observation points, not claims that they passed.

| Object, surface or boundary | Visible sign and working gesture |
|---|---|
| Display’s desktop entry and phone Admin-list entry | Display at the foot, “Squadron colours” beneath; opens the page only for an eligible person |
| Display’s closed and open squadron rows | Number box and round swatch; press the row to open Colour, Brightness and Save |
| Draft colour | Changes the edited row and preview before Save; distinguish it from the saved colour |
| Saved personal colour | Save writes the signed-in person’s choice; other saved squadron choices survive |
| Default colour | Used where that person has never saved a choice; creating another squadron must not reshuffle it |
| Real bell’s ordinary lines | Squadron prefix, named outsider’s home box, read/unread and struck states |
| Real bell’s specialised content | Plan lines, worked-out posting/OIL lines, access requests and bug-report content where present |
| Real bell’s Show row | Saved personal colours when multiple squadrons are on; grey off and light-blue single-on exceptions |
| Shell bell copies | Open from each available page, including Admin, Help, schedule, Inputs, Quals, Logic, Leave War and Tracker |
| Scheduler Board’s bell | Its own bar and overlay; colours and gestures must work above the board |
| Preview’s independent copies | Number boxes, home boxes, swatches represented in its lines and Show row; empty and truncated content |
| Save readers | Immediate redraw, leaving and returning, reload, Logout/sign-in and squadron changes |
| Undo/Redo | Save must not become a colour Undo step or undo another person’s colours |
| Eligibility readers | Home squadron, Plan, master-admin access, View-only access, member view, grant changes |
| Other people | Their bells and personal settings must retain their own colours |
| Explicit exclusions | Help reports, sign-off boxes and Users’ squadron numbers remain grey |
| Overlays and exits | Bell above an open row, Schedules menu, phone menu, failed-save band, access-refresh card, page back control |
| Keyboard and layout | Tab, Shift+Tab, Enter/Space, slider arrows, Escape; focus, scrolling and resize in both directions |

**Ranked scenarios**

**S1 — The board’s separate bell misses the saved colour.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Create 150, enable all three Show switches, and produce fresh lines from multiple squadrons. Save distinct colours on Display. Open the Scheduler Board, then its own bell; toggle Show and open a legitimate line.  
**EXPECTED:** The board bell uses Saber’s saved colours, remains above the board and accepts its controls. Its unread dots stay blue. **Source:** D2638, D2639; Plan §19.13; design page’s board-bar contract.  
**Disproves:** Default colours, hidden overlay, dead controls or clicks reaching the board beneath.

**S2 — A named man’s home box uses the line’s colour.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Have Kestrel give Hunter Plan of 149, producing the fresh “Hunter” line for 149’s admins. As Saber, save different colours for 142 and 149; show both and inspect that line.  
**EXPECTED:** The leading 149 box uses Saber’s 149 choice; Hunter’s 142 box uses Saber’s 142 choice. **Source:** D2652 N1; Plan §19.13 V38.  
**Disproves:** Both boxes use one colour, either remains at its default, or Hunter’s own preferences determine Saber’s display.

**S3 — The one-squadron exception disappears.**  
**Who/size:** Kestrel [149’s admin], D and P.  
**Setup/actions:** With no other bell rights, inspect the fresh line naming Hunter from S2.  
**EXPECTED:** Hunter still wears his home number, 142. The ordinary leading squadron prefix remains absent; the specific home-number rule survives the general one-squadron wording. **Source:** D3326; D3327; D2652 N1.  
**Disproves:** “No numbers with one squadron” removes Hunter’s home number. Record the home box’s painted colour separately if its treatment conflicts with the older one-squadron contract.

**S4 — A worked-out line bypasses the colour choice.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Through the normal posting and holiday/input controls, create an “off the manpower” line and a holiday line needing an OIL answer. Show their squadrons alongside another; save new colours and reopen the bell.  
**EXPECTED:** Every qualifying squadron number uses the same saved choice as an ordinary stored line. Colour changes do not change the underlying pending work. **Source:** D2638; Plan §19.13; notifications register B10/B12.  
**Disproves:** Only stored lines recolour, or saving a colour changes a pending count.

**S5 — Bug-report content follows a different colour or Show rule.**  
**Who/size:** Osprey [149’s member], then Saber [142’s master admin], D and P.  
**Setup/actions:** File a fresh report as Osprey. As Saber, save a new 149 colour, keep 149 off under Show, and inspect the bell and Help. Repeat with multiple Show switches on.  
**EXPECTED:** The report still rings Saber’s bell despite 149 being off. Any qualifying coloured squadron box in the bell uses his choice; Help’s report number stays grey. **Source:** D3329; D2731 Q6; Plan §19.13.  
**Disproves:** Show suppresses the required alert, or personal colour leaks onto Help. Record a special report summary with no squadron box rather than inventing one.

**S6 — Older, read or struck lines keep stale colours.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Create enough fresh notices to expose “more,” including an input change later taken back. Read some, leave others unread, save a colour, then expand the older lines and use Mark all read.  
**EXPECTED:** Qualifying number boxes share the saved colour through unread, read and struck states; unread dots retain their own blue. **Source:** D2638; Plan §19.13; Step 0 BL1’s preserved behaviour.  
**Disproves:** Expanded or read lines use old colours, or colour saving changes their read/taken-back state.

**S7 — Another page’s bell retains the previous colour.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Save 149’s colour, then open the bell from every available page: View-only Sched, Edit Schedule, Inputs, Quals, Logic, Leave War, Tracker, Help and Admin. Return to Display.  
**EXPECTED:** The same qualifying line and Show button use the same personal colour everywhere. **Source:** D2639; D2731 Q3c; Plan §19.13’s common reader and saved-colour promise.  
**Disproves:** A page-specific bell retains a default or a previous choice.

**S8 — Logout passes one person’s colours to another.**  
**Who/size:** Hunter [142’s admin, Plan of 149], Kestrel [149’s admin, temporarily Plan of 142], Saber [master admin], D and P.  
**Setup/actions:** Save different 149 colours for Hunter and Kestrel. Log out and sign in successively as Kestrel, Saber, Hunter; inspect Display and the real bell each time.  
**EXPECTED:** Each sees only his own choice; Saber’s untouched choice stays at the start. Hunter’s survives his return. **Source:** D2652 N2a; Plan V40; data-model §11, SquadronColours.  
**Disproves:** Any colour follows the previous sign-in or one person’s Save overwrites another’s.

**S9 — Save looks successful but is lost on reload.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** On a normal persistent production build, save 149 green, wait for saving to finish, reload, sign back in and reopen Display and the bell.  
**EXPECTED:** The row, swatch, qualifying line boxes and Show button still use the saved choice. **Source:** D2652 N2a; Plan V40; SquadronColours storage contract.  
**Disproves:** Any reader reverts to gold, or the choice survives only until reload.

**S10 — Saving a second squadron erases the first.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Save distinct choices for 149, then 142, then 150. Change 149 again; leave, return and reload.  
**EXPECTED:** Each Save changes that squadron’s personal choice and preserves the other two. **Source:** D2639; D2652 N2a; data-model’s one choice per person and squadron.  
**Disproves:** A later Save resets another row, swaps choices or leaves the preview and real bell disagreeing.

**S11 — Colour Save creates an Undo step in an otherwise empty history.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Start a new sign-in with no undoable actions. Save a colour; inspect and press Undo/Redo where available.  
**EXPECTED:** No colour Undo/Redo step appears; the saved choice remains. **Source:** D2731 Q3d.  
**Disproves:** Undo reverses the colour or a colour action becomes the next available step.

**S12 — Colour Save intercepts Undo of real work.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Make one ordinary undoable change on 142. Save 149’s colour. Press Undo, then Redo, and inspect both the ordinary change and the colour.  
**EXPECTED:** Undo/Redo act on the ordinary change; the colour remains saved. **Source:** D2731 Q3d’s explicit example.  
**Disproves:** The colour is reversed, the wrong ordinary action is undone, or one press is consumed by colour saving.

**S13 — Saving a colour destroys a waiting Redo.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D.  
**Setup/actions:** Make and undo an ordinary change, leaving Redo available. Save a colour and press Redo.  
**EXPECTED:** **RECORD exactly what Redo offers and does.** D2731 rules out a colour Undo step, but does not explicitly settle whether this non-step preserves a pre-existing Redo branch.  
**Disproves:** No product verdict until that reading is settled. Capture the ordinary change and saved colour before and after; do not call an absent Redo a confirmed BL2 fault on inference alone.

**S14 — A newly created squadron lacks a usable colour row.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Starting with 142/149/150, use + New squadron to create 145. Return to Display, open its row, change and save its colour; inspect Show and a fresh qualifying line.  
**EXPECTED:** 145 is listed, has a start, can receive Saber’s choice and uses it downstream. Existing starts and saved choices do not shift. **Source:** D2652 N2b; D2731 Q3b–c; D3328; Plan V41.  
**Disproves:** Missing row, uneditable colour, mismatched consumers or renumbered colours elsewhere. The separately filed D3331 starting-colour picker is not a BL2 failure.

**S15 — Undoing a new squadron leaves its row behind.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** In a fresh case, create an otherwise unused squadron. Open Display and use the top-bar Undo for its creation; then Redo if offered.  
**EXPECTED:** Where Undo actually removes the squadron, Display and Show stop listing it; restored eligible squadrons return consistently. Existing colours remain intact. **Source:** D2731 Q3b; Plan’s list of existing eligible squadrons; D3328.  
**Disproves:** A removed squadron remains editable or another inherits its personal colour. If Undo is refused, record the exact reason; do not claim removal occurred.

**S16 — Plan is taken away while Display is open.**  
**Who/size:** Hunter [142’s admin, Plan of 149 and 150], with Saber [master admin], D and P.  
**Setup/actions:** Hunter opens 149’s sliders. In a second supported session, Saber removes Hunter’s Plan of 149 through Users. Observe Hunter before pressing Save, then follow any refresh instruction. Repeat losing his last non-home Plan.  
**EXPECTED:** Once the change reaches Hunter’s session, 149 is no longer eligible; after losing the final extra entitlement, no colours section is offered. A required access-refresh card must take precedence. **Source:** D2310, D2591, D2731 Q1–Q3.  
**Disproves:** After confirmed receipt or refresh, ineligible rows remain usable.

**S17 — Plan is added while Display is open.**  
**Who/size:** Hunter [142’s admin, Plan of 149, View of 150], with Saber [master admin], D and P.  
**Setup/actions:** Keep Display open while Saber changes Hunter’s 150 right from View to Plan through Users. Observe, then follow the access-refresh route.  
**EXPECTED:** After the new rights are received, 150 becomes eligible and uses Hunter’s saved choice if one exists, otherwise its start. View alone had not qualified it. **Source:** D2731 Q3b; Plan §19.13; D2591.  
**Disproves:** It remains absent after refresh, or appeared while held only through View.

For **S16–S17**, this prototype has no general live cross-tab/device synchronisation. If the second session’s change cannot reach the held page, mark that live portion **NOT WALKED**, then perform the reload/sign-in twin. Do not manufacture delivery through the console or report absent synchronisation as a BL2 fault.

**S18 — Losing and regaining access erases a personal choice.**  
**Who/size:** Hunter [142’s admin], with Saber [master admin], D.  
**Setup/actions:** Hunter saves 149 green. Through separate sign-ins, Saber removes Plan; Hunter signs in and checks eligibility. Saber restores Plan; Hunter signs in again.  
**EXPECTED:** Eligibility follows the current right; the saved personal choice returns when 149 becomes eligible again. **Source:** D2731 Q3b; SquadronColours contract: saved personal rows are not removed by access changes.  
**Disproves:** A current ineligible row is offered, or restoring the right silently resets the saved choice.

**S19 — The list is sorted by number instead of home first.**  
**Who/size:** Kestrel [149’s admin, Plan of 142 and 150], D and P.  
**Setup/actions:** Grant the additional rights through Users; inspect Display and Show, then switch 142 off.  
**EXPECTED:** Both lists begin 149, then 142, then 150; Display keeps all three. **Source:** D2730 Q1; D2652 N3h; D2731 Q2–Q3b.  
**Disproves:** 142 comes first, the lists disagree, or turning Show off removes its Display row.

**S20 — A member or one-squadron admin receives an empty Display door.**  
**Who/size:** Ranger [142’s member], Osprey [149’s member], Kestrel [149-only admin], D and P.  
**Setup/actions:** Sign in as each; inspect the available navigation and, for Kestrel, Admin’s full list.  
**EXPECTED:** Members receive no Display route; Kestrel’s Admin list ends without a Display card while only colours would occupy it. **Source:** D2652 N2e; D2731 Q1.  
**Disproves:** A member can open it through normal controls, or Kestrel is sent to an empty colours page.

**S21 — View-only access is mistaken for bell access.**  
**Who/size:** Hunter [142’s admin, Plan of 149, View of 150], D and P.  
**Setup/actions:** Inspect Display on 142; pick 150 through Schedules; return home. Switch to member view and back using the normal badge/menu control.  
**EXPECTED:** 150 is absent from Hunter’s colour list. On a View-only squadron, no Admin route is offered; member view does not expose Display. Returning restores his authorised page and saved choices. **Source:** Plan §19.13; People & accounts’ View/member-view contracts.  
**Disproves:** Mere View grants editing or a stale Display page remains usable in member view. Unsaved-slide disposal is RECORD.

**S22 — Switching Show off hides or resets Display.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Save distinct colours; turn 149 off, inspect Display, turn both off if permitted, then restore one and both.  
**EXPECTED:** Display and its saved rows remain. Off buttons are grey; a sole active button is light blue; with multiple on, active buttons use personal colours. **Source:** D2731 Q2; D3327.  
**Disproves:** Display vanishes, a colour resets, or off/single-on styling contradicts D3327. Preview filtering is RECORD separately.

**S23 — A draft preview writes the real preference before Save.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Open 149, move Colour without saving; inspect its row and preview. Open the real bell over Display, then close it and press Save.  
**EXPECTED:** Before Save, row and preview show the draft. Only Save commits the personal preference; afterwards the real bell uses it. **Source:** D2639; D2652 N2c; Plan V39.  
**Disproves:** Preview fails to change or the unsaved draft becomes the persisted choice. Record any temporary real-bell draft rendering separately from persistence.

**S24 — The preview cannot demonstrate the squadron being edited.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Compare an empty bell, one eligible squadron with no lines, and a bell with more than five recent lines all from another squadron. Slide the unrepresented squadron’s colour.  
**EXPECTED:** **RECORD exactly what is shown**, including “Nothing new,” the available number boxes and Show buttons. **Source:** D2639’s preview promise; the unruled newest-five interpretation.  
**Disproves:** No automatic verdict on empty/sample content. Identify precisely what the admin can and cannot preview before saving.

**S25 — Preview controls silently change real notifications.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** With unread real notices, press the preview’s lines, Show buttons and Mark all read; try Tab/Enter too. Reopen the real bell.  
**EXPECTED:** **RECORD exactly what each preview control does**, including navigation, read state and Show state. **Source:** D2639; inertness is unruled.  
**Disproves:** No PASS for inertness or interactivity alone. Any real mutation must be reported plainly, because the owner must decide whether a preview should perform it.

**S26 — A permitted slider value becomes unreadable on a different background.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Sweep representative red, green, blue, cyan, yellow and violet hues at both Brightness ends and intermediate positions. Save boundary choices; inspect row, preview, actual number box and active Show button, including hover/focus/read states.  
**EXPECTED:** Values offered for selection remain readable on their actual painted backgrounds, without a later refusal or warning. **Source:** D2652 N2d; Plan V42; design guide §4.  
**Disproves:** A permitted value makes a required number illegible. Record measured contrast; 4.5:1 is the builder’s named check, while the exact pale endpoint remains RECORD.

**S27 — Opening the approved blue silently changes it.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Open 150’s untouched blue row; close and reopen it without moving anything; inspect after reload. Separately move each slider by its smallest possible step.  
**EXPECTED:** Opening alone preserves the approved blue and writes no new choice. **Source:** D3327; D3328.  
**Disproves:** Blue changes merely on opening or closing. **RECORD** the first-movement jump into the constrained range; do not reject the approved untouched blue under a generic contrast threshold.

**S28 — Choosing similar colours is warned or refused.**  
**Who/size:** Saber [142’s master admin], D and P.  
**Setup/actions:** Set two squadrons to matching or nearly matching colours; also choose colours close to the unread blue, warning red and posting amber. Save each.  
**EXPECTED:** No closeness warning or refusal; the number still identifies each squadron and unread dots retain their own meaning. **Source:** D2649; D2638.  
**Disproves:** A new warning, forced separation, refusal or recoloured unread dot.

**S29 — Save’s unruled states conceal a broken edit.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Open an untouched row; move one slider; return it exactly to its starting value; move again; Save; press Save again if enabled.  
**EXPECTED:** **RECORD** enabled/disabled states and whether the row remains open. A changed colour that can be saved must then agree across the row and real bell. **Source:** D2639; Plan V39; brief’s unruled Save-state reading.  
**Disproves:** A genuine changed choice cannot be saved, or Save commits a different choice. Do not fail solely because its enablement differs from the builder’s preference.

**S30 — Closing or changing rows loses the wrong colour.**  
**Who/size:** Hunter [142’s admin, Plan of 149 and 150], D and P.  
**Setup/actions:** Make an unsaved slide on 149; close its row and reopen. Repeat by opening 150 instead. Run once with only Colour changed and once with both sliders changed.  
**EXPECTED:** **RECORD** draft retention, questions and saved values for each exit. No unsaved action may overwrite another squadron’s saved choice. **Source:** D2639’s open discard reading; D3349; D2652 N2a.  
**Disproves:** Wrong-row or wrong-person persistence is a fault; discard-versus-retain is not yet a settled pass condition.

**S31 — Leaving Display and returning revives or drops a draft unexpectedly.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Change one slider, then both; leave through another Admin entry, a Users jump, another main page, and the phone’s Display back control. Return immediately and after another page has settled.  
**EXPECTED:** **RECORD** each exit’s handling of unsaved work; previously saved colours remain intact. **Source:** D2639 open reading; D3349; D2731 Q3.  
**Disproves:** Saved colours vanish or a draft is silently committed. Show the differing one-control/two-control cases to the owner.

**S32 — Squadron selection with an open colour slide.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** On Display, try the top Schedules picker with an unchanged row, one changed slider, and both changed. Pick 149 from 142, then repeat through the phone menu.  
**EXPECTED:** **RECORD exactly what it says and does**: selected squadron, open row, draft, saved colour, question or refusal. **Source:** brief’s explicit hold, card 124; D2825; D3349.  
**Disproves:** No pass/fail decision on the held behaviour. Do not impose D2731 Q4’s old “Blocked” text or assume silent discard is approved.

**S33 — Escape reaches through a newer overlay.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Open a colour row, then the real bell or Schedules menu. Press Escape once, inspect the row, then press Escape again. Repeat with a changed slider.  
**EXPECTED:** Escape closes the most recently opened overlay first; keyboard focus returns sensibly. **Source:** design guide §2. Draft disposal on the later row close is **RECORD**, D2639.  
**Disproves:** One Escape closes or alters the row behind the overlay, or focus disappears under the top bar.

**S34 — Colour editing cannot be completed with the keyboard.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P with keyboard input.  
**Setup/actions:** Starting from Admin navigation, use Tab/Shift+Tab and Enter/Space to open Display and a row. Use arrows on both sliders, Tab to Save and activate it, then close the row. Repeat with the page scrolled.  
**EXPECTED:** Every new control is reachable and usable, focus remains visible, slider keys change the preview, and Save commits that choice. **Source:** design guide §2; D2639.  
**Disproves:** A mouse-only step, hidden focus, arrow keys moving the page instead of the focused slider, or focus trapped outside Save.

**S35 — The ordinary phone task fails after scrolling.**  
**Who/size:** Saber [142’s master admin], P.  
**Setup/actions:** Open Admin, scroll to Display, open the first and last rows, drag each slider slowly and with a short quick movement, save, scroll down to preview, and return to the real bell.  
**EXPECTED:** The number box and swatch are present, controls fit and respond, the preview sits below the colours, and Save’s result is visible downstream. **Source:** approved phone drawing; D2652 N2c; Plan V39.  
**Disproves:** Missed/overlapping targets, sideways page overflow, a hidden Save, a drag scrolling instead of adjusting, or a mismatched preview.

**S36 — Desktop construction diverges from the approved drawing.**  
**Who/size:** Saber [142’s master admin], D.  
**Setup/actions:** Match the three-squadron drawing’s content, open 149, and compare before and during a slide.  
**EXPECTED:** Display sits at Admin’s foot; one Squadron colours section; matching number boxes and round swatches; raised open row; Colour, Brightness and Save; preview beside it. **Source:** the approved desktop and moved-colour drawings; D2640; D2731.  
**Disproves:** An omitted component, materially different grouping or alignment, clipped content or an unreported departure. Reset’s omission remains the declared hold, not an invented completed feature.

**S37 — Resizing leaves the wrong layout or destroys a draft.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D resized to P and back.  
**Setup/actions:** With a row open, resize without navigating; cross 1099/1100/1101 pixels in both directions, then return to the required phone and desktop sizes. Repeat from the phone Admin list.  
**EXPECTED:** Required endpoint layouts remain usable and saved colours survive. **RECORD** the precise breakpoint and draft retention. **Source:** approved drawings; design guide §§3/6; brief’s unruled breakpoint.  
**Disproves:** Missing entry, duplicated panel, unreachable controls or stale layout after width changes. Exactly 1100 is not itself an approved pass criterion.

**S38 — A failed colour Save is mistaken for an unsaved slide.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Use the app’s declared failed-save test mode. Change a colour and press Save; inspect the band, then try a squadron pick, member-view switch and another-squadron bell line. Press Retry.  
**EXPECTED:** Failure is visibly “Not saved”; those exits require Retry, unlike an ordinary draft slide. Retry stays available and unobscured. **Source:** D2594; D2825; failed-save display contract.  
**Disproves:** Silent success, a lost choice without warning, blocked Retry or failed-save protection bypassed. Run successful recovery only through a supported way to end the failure; do not invent a console switch.

**S39 — Reset is judged against an answer the owner has not given.**  
**Who/size:** Hunter [142’s admin, Plan of 149], D and P.  
**Setup/actions:** Save 149 green. Reopen the row and inspect whether Reset exists; if offered, press it once, inspect row/preview/real bell, leave and return, then inspect after reload.  
**EXPECTED:** **RECORD exactly what it says and does.** Reset ultimately means the starting colour, not merely cancelling the current slide; immediate application versus Save remains unanswered. **Source:** D2731 Q3a; Step 0 F7; card 123.  
**Disproves:** No failure for the explicitly omitted control. Any offered behaviour must be recorded for the pending choice, not accepted as ruled.

**S40 — Personal bell colours leak into unrelated screens or change protected words.**  
**Who/size:** Saber [master admin], Hunter [142’s admin, Plan of 149], Kestrel [149’s admin], Ranger [142’s member], D and P.  
**Setup/actions:** Save conspicuous colours. Inspect Help’s reports, an outsider in the sign-off list and closed box, Users’ outside-person row, and Ranger’s bell. Also inspect a fresh account-change line and a posting line.  
**EXPECTED:** Help, sign-off and Users numbers remain grey; a member’s existing grey mark stays grey; posting lines gain no home-number box. “Made an admin of 149 · Kestrel” stays as ruled. Help reads “Spotted something wrong, or something that could work better? Only the master admins see your report.” **Source:** Plan §19.13; D3327; D3339.  
**Disproves:** Personal colours, extra home boxes or altered protected wording appear on these excluded surfaces.

**Explicit negatives and limits**

- I considered old slotless records, migrations and malformed historical colour data; **nothing to walk solely for those**, because D56 excludes stored-data-only harm where new writes are correct.
- I considered a scheduler who is not an admin; **no such scenario**, D785.
- I considered VoiceOver and spoken labels; **no screen-reader scenario**, D3071/D3162. Keyboard and visible focus remain covered.
- I considered writing another person’s colours through developer tools; **no production gesture exists to walk**. The own-row gate remains the separately assigned security/code reader’s work; S8 covers observable account isolation.
- I considered cross-device propagation of personal choices; **no synchronisation claim**, because this build stores each browser’s world locally. Equal defaults across fresh devices remain a valid expectation.
- I considered live permission changes while a page stays open; **included, but delivery must be proved**. Lack of prototype synchronisation is not evidence of a Display defect.
- I considered the new master-admin starting-colour picker and replacement eight-colour palette; **separately filed work**, D3331/D3323. S14 checks current new-squadron integration without treating those controls as already delivered.
- I considered enforcing the guide’s contrast target against untouched approved 150 blue; **not a new failure**, D3327. Newly selected colours remain in S26.
- I considered adding Display fold defaults or another settings section; **nothing authorised to walk**, D2640 and the separately queued older Display idea.
- I considered changing OIL calculations, published signatures or notification wording as part of colour saving; **none is authorised**. Their visible values and words are unchanged boundaries, not invitations to rebuild those features.
- I considered demanding sample notices in an empty preview, interactive preview controls, a specific Save-disabled state, a 1100-pixel breakpoint or automatic draft retention; **all remain RECORD where unruled**.
- WebKit at the requested size does not prove real iPhone touch handling, browser toolbar movement or native control appearance. Those limitations must accompany the eventual walk evidence.

**Walk: not run — scenario design only. Rulings: none this session.**