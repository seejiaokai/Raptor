SCENARIOS-Astra

Read-only scenario design from the exported copy of commit **eb9553ce8**, branch **claude/al-look-build-229**. No files changed. No other designer’s list or this round’s reports read. These are proposed checks, not walk results.

**18 scenarios. The five most likely to find a fault, ranked: A06, A07, A02, A11, A01.** Each is marked ★ below.

Two distinctions matter when running them:

- A request’s name in **Unavailable** or **Personal Inputs** opens its window. Its name on a request-derived **Ground Programme** row is a typing box. Check both, preserving the typing box’s mouse hint under D3016.
- Personal Inputs does not necessarily carry the amendment mark shown on the request’s programme or Unavailable row. Record its actual marking; do not manufacture marks or call their absence a failure solely from this brief.

**Shared setup and evidence**

Use the production build, with new test changes made through the app’s controls. Desktop means **1536×864**; phone means **402×874**. All schedulers are admins. Use ordinary saved storage for reload checks.

Make a valid day with the required rows, fill the boxes, sign and publish it. Then create these states through the app:

| State | How to make it | Expected sign |
|---|---|---|
| Unmarked | Present at original publication, unchanged afterward; also retain an unpublished comparison day | No amendment colour or line |
| Waiting | Change it after publication | Dotted line in the next amendment’s colour |
| Newest | Sign and publish that change | Solid line in that amendment’s colour |
| Older | Publish a later, unrelated change | Words retain their colour without an underline; an emptied place retains its older dot |

For qualifying emptied boxes, the waiting and newest lines are **1.5px**; changed words retain **1px**. Use AL1 lemon and AL2 orange for the basic sequence. Keep the cancellation strike, keyboard ring, missing-time outline and typing-box mouse hint distinct from the amendment line.

For each decisive observation, save and inspect a close-up and enough surrounding screen to identify the place. Measure the rendered line as well as looking at its pixels. A style value alone does not prove a visible mark. On phone, capture immediately after the tap, within about 100ms of release, and again once settled. Run the visual cases in Chromium and WebKit; neither proves the physical iPhone’s keyboard motion.

If a setup cannot be reached through controls, report **NOT WALKED**, with the attempted route. Do not insert test records or marks directly to make it reachable.

**Coverage map**

| Object or route | Visible sign and working gesture to check |
|---|---|
| Unavailable request, single or shared | Name button on Edit Schedule and board; correct amendment line; click and keyboard opening |
| Personal Inputs request, accepted, rejected or cancelled | Unfold the panel; name button and existing click hint; preserve its actual amendment treatment |
| Request-derived Ground Programme row | Editable name, times and remarks; changes reach the request and Inputs pages |
| Request-derived Common Programme row | Same check when ALL/ALL AVAIL places the request there; separate from an ordinary programme row |
| Ordinary typed schedule boxes | Flight and row remarks, callsign, mission, wave/duty/sim labels, programme names and subtitles, day notes, times |
| Separately drawn boxes | Area, area time, scheduler notes, typed sim crew display, stores and Traffic |
| Writers | Request window; inline request cells; programme-row cells; schedule text boxes; stores controls; Traffic window; Reject/accept/CX; Undo/Redo |
| Readers and consumers | Edit Schedule; board; View-only working and issued copies; older-version view; Inputs list/calendar; pending changes and History; applicable bell notice; print/export |
| Roles | Admin scheduler editing; admin reading a frozen version; member reading the issued day and editing an allowed own request |
| Other marks and windows | Keyboard focus; mouse hint; cancellation strike; LATE; missing-time warning; History; request window; Traffic window; version controls; OIL view |

**A01 — ★ Priority 5: a shared request’s programme row and its window-opening name**

**Pages/device:** Scheduler Board first, then Edit Schedule and Inputs; desktop.

**Setup/actions:** File a titled Meeting for two named people through Inputs. Confirm its Ground Programme row and Personal Inputs entry. Publish the day. Change its title or remark through the programme row, then inspect waiting, newest and older states. At each state, move the mouse onto and away from both the programme name and the Personal Inputs name. Open the request from Personal Inputs. Repeat with an eligible request containing ALL/ALL AVAIL, drawn on Common Programme.

**Expected:** The programme box remains editable and keeps its normal typing hint. Its amendment line keeps the correct meaning. The button opens the same shared request; any amendment line it carries stays unchanged under the mouse. The request’s changed words agree on the Inputs pages. D3016, D3068, D739, D755.

**Disproof/risk:** Suppressing the typing hint, changing an older mark into a solid line, losing a waiting line, opening the wrong request, or updating only one copy. These programme rows use a different route from the name buttons.

**A02 — ★ Priority 3: cancellation and rejection beside amendment marks**

**Pages/device:** Board Unavailable and Personal Inputs, then their Edit Schedule counterparts; desktop.

**Setup/actions:** File an Other request under Unavailable and an activity request on Ground Programme. Publish. Cancel an eligible request through its schedule controls, giving a reason. Inspect its visible name buttons while waiting, newest and older, mouse away/on/away. Separately Reject an activity request through Personal Inputs; inspect the remaining entry and reopen its window. Restore it through the offered controls and repeat.

**Expected:** A cancelled name keeps its cancellation strike and CX indication; any amendment underline remains independently dotted, solid or absent as appropriate. Mouse-over changes neither meaning. Rejection remains distinct from cancellation. The window opens the correct request and shows its cancellation status where applicable. D3068, D767, D760, D771. Record the Personal Inputs entry’s exact amendment treatment.

**Disproof/risk:** Hover removes the strike, a strike replaces the amendment underline, an older request acquires an underline, or rejection makes the wrong request open. Several decorations compete on the same name.

**A03 — all Edit Schedule request locations and both request writers**

**Pages/device:** Edit Schedule, board and Inputs; desktop.

**Setup/actions:** Publish a day with leave under Unavailable and a titled appointment on Ground Programme. Add another leave request after publication. Change one existing request through its window and the other through its programme row. Inspect Unavailable, unfolded Personal Inputs and Ground Programme in all four states. Move the mouse across each name, its edges and its neighbouring kind label.

**Expected:** Waiting Unavailable words are coloured and dotted; newest words are solid-underlined; older words retain colour only. Name-button hover leaves those lines unchanged. Programme typing boxes keep their separate mouse treatment. D3063, D3013, D3060, D3068, D3016.

**Disproof/risk:** A newly filed request works but an edited one does not; a mark lands on the neighbouring kind label; or one page disagrees with the other. A single sampled request cannot cover these different writers and locations.

**A04 — unmarked requests retain their click hint**

**Pages/device:** Edit Schedule and board; desktop.

**Setup/actions:** Keep one untouched request on the published day and another on the unpublished comparison day. Include Unavailable and Personal Inputs names, short and long titles. Hover, leave, click, close and hover again. Open a SANS availability card once as a neighbouring request-opening control.

**Expected:** Unmarked Edit Schedule name buttons retain their ordinary hover underline. Board name boxes retain their brightening, without acquiring an amendment underline. Clicking still opens the right request. No amendment mark appears merely from opening it. D3068; board brightening and SANS card behaviour as built before these two changes.

**Disproof/risk:** The narrowed hover rule removes an ordinary click hint, adds amendment styling to an unmarked request, or affects a different request-opening control.

**A05 — keyboard focus remains separate from amendment status**

**Pages/device:** Edit Schedule and board; desktop.

**Setup/actions:** With unmarked, waiting, newest and older request names available, reach each button using Tab and Shift+Tab. Activate with Enter and Space on separate visits. Close the request window and inspect focus. Move the mouse over the focused name, then away.

**Expected:** A visible cyan focus ring remains distinguishable from the amendment line. Opening and closing preserve the correct request and leave its amendment state unchanged. D3068 and the design guide’s keyboard/focus rules.

**Disproof/risk:** The ring disappears against a coloured name, focus causes a false solid underline, Space scrolls without opening the button, or closing loses the keyboard position.

**A06 — ★ Priority 1: cleared area and area time**

**Pages/device:** Edit Schedule first, board and View-only comparison; desktop and phone.

**Setup/actions:** Enter both an area and an area time, then publish. Clear only the area through its own box and leave the box. Inspect waiting and newest states. Publish an unrelated amendment to make it older. Repeat for area time, then clear both together on a fresh example.

**Expected:** Each emptied box retains one mark: a **1.5px dotted** line while waiting, **1.5px solid** while newest, then an older dot without an underline. The neighbouring value stays unchanged. Both emptying together leaves a mark for each. D3069, D3018, D2975.

**Disproof/risk:** A 1px line, no mark, two marks for one empty box, or one box borrowing the other’s state. Area and area time are drawn separately from ordinary remarks, making them a strong missing-coverage candidate.

**A07 — ★ Priority 2: scheduler notes, including public notes**

**Pages/device:** Edit Schedule; board and View-only comparison; desktop and phone.

**Setup/actions:** Enter scheduler notes under Common Programme, Duties, Sims and Ground Programme. Make one public while retaining its section. Publish. Erase each note through its box without deleting its section. Inspect waiting, newest and older states. Read the public note on View-only Sched after publication.

**Expected:** Every erased note keeps the appropriate emptied-place mark; waiting/newest lines on Edit Schedule are **1.5px**. Hints remain recognisable as hints. A public note’s emptied place remains visible on the issued face where its mark belongs; private notes remain private. D3069, D3018 and the amendment-mark contract.

**Disproof/risk:** A note keeps a thinner line, loses its mark, colours the hint as real text, or vanishes from the public face. These boxes have their own drawing and hint rules.

**A08 — sim label, typed crew name and the never-filled comparison**

**Pages/device:** Edit Schedule and board, then View-only; desktop and phone.

**Setup/actions:** Add ordinary AMT/OFT rows through their controls. Give one a label before publication; leave another label blank. Where the app offers a typed crew-name row through a real control or template, include it. After publication, erase the filled label. On the never-filled row change another property sharing its amendment mark, such as CX. Exercise the typed crew-name change/clear only if a real editing route exists.

**Expected:** The erased label gets the 1.5px waiting/newest line, then the older dot. The label that never held words keeps its plain grey dash. A displayed typed crew name retains the approved shared-mark behaviour and absence of a box. D3069, D3018, D3062. Record exactly how a reachable crew-name clearing is drawn.

**Disproof/risk:** A never-filled label gains a deletion line, a real erased label loses one, or a label change produces misleading crew-name treatment. Do not create a crew-name editor or inject a crew-name change for this test.

**A09 — remaining ordinary typed-box families**

**Pages/device:** Edit Schedule; desktop and phone.

**Setup/actions:** Before publishing, fill a flight remark, duty remark, sim remark, ground/programme remark, formation callsign, mission, wave label, duty block label, duty role, programme name/subtitle and day note. Clear each separately through its own control, retaining its row. Carry each legal emptying through waiting, newest and older states.

**Expected:** Each qualifying emptied box follows the 1.5px dotted/solid/older-dot sequence. A changed box still containing words keeps its 1px word line. D3069, D3018. If a control refuses an empty value, record the refusal and unchanged value rather than bypassing it.

**Disproof/risk:** Any family behaves differently despite the same promise, a whole row disappears instead of leaving the box, or the line thickens on neighbouring words. Separate labels and remarks can have stronger local styling.

**A10 — emptied times with and without a missing-time outline**

**Pages/device:** Edit Schedule, with board comparison; desktop and phone.

**Setup/actions:** Publish valid flying, duty, sim, Ground and Common Programme times. Include a row with nobody on it. Clear each relevant start/end or flying time separately. Observe both an ordinary empty-time box and one that raises the missing-time outline. Restore required times before publishing; use a legally publishable empty row for newest/older checks.

**Expected:** The waiting line is 1.5px inside the missing-time outline, which retains its warning meaning and size. Other qualifying empty times also use 1.5px. Legal published emptyings become solid, then older dots. D3065, D3069, D3018.

**Disproof/risk:** The warning covers the mark, the line becomes thinner inside the outline, a second line appears, or the walk “proves” publication only by bypassing a required-time refusal.

**A11 — ★ Priority 4: erase, leave immediately, refill**

**Pages/device:** Edit Schedule; desktop and phone.

**Setup/actions:** Start with a published remark containing words. Select all and erase using Backspace; move straight into the next editable box with Tab on desktop or a tap on phone. Observe before and after the page redraws. Repeat using Delete, then with multiline text. Type replacement words into the empty box, leave it, then erase again. Repeat on an area and a scheduler-note box.

**Expected:** Once the emptying is saved, the visible empty place has the correct 1.5px line without requiring a page change. Replacement words use the 1px word line; no empty-place dot or line remains beside them. Escape preserves the app’s existing cancel behaviour. D3069, D3018.

**Disproof/risk:** A blank-looking box lacks its mark until navigation, retains an invisible leftover line of text, or keeps the thick empty-place line under replacement words. Real typing can leave a different result from clearing a value directly in a test.

**A12 — stores and remark remain two separate emptyings**

**Pages/device:** Edit Schedule and board, then View-only; desktop and phone.

**Setup/actions:** Publish a jet with stores and a written remark. Remove stores through their own controls until none remain, leaving the remark unchanged. Then erase the remark. Inspect waiting, newest and older states; refill the remark while leaving stores empty.

**Expected:** Stores all removed leave their own short mark. The unchanged remark stays plain. With both erased there are two separate marks; the remark’s waiting/newest line is 1.5px. Refilling it gives its words the 1px line while the stores mark remains. D3015, D3062, D3069.

**Disproof/risk:** One emptying hides the other, the entire remark acquires the stores mark, or refilling the remark removes the stores evidence.

**A13 — Traffic is still a marked word**

**Pages/device:** Edit Schedule, board and View-only; desktop and phone.

**Setup/actions:** Enter Traffic through the wave’s Traffic window and publish. Reopen it, clear its contents through the offered controls, and close it normally. Inspect waiting, newest and older states. Reopen and refill it. On an older-version view, inspect the board’s Traffic word.

**Expected:** “Traffic” remains a word carrying its amendment colour and appropriate word line; it does not become an empty-box dash. A board look-back shows the marked word rather than an editing button. D3014, D2976; D3069 applies only to any actual qualifying emptied box, not to this persistent label.

**Disproof/risk:** The label loses its mark when its contents become empty, receives the 1.5px empty-box treatment, or opens an editable window from a read-only view.

**A14 — Undo and Redo restore both content and mark**

**Pages/device:** Edit Schedule and board; desktop and phone.

**Setup/actions:** On a published day, clear a remark, then Undo and Redo using the app’s buttons. Repeat with a request-window edit and a programme-row edit. After publishing an emptying, refill it, Undo and Redo that refill. Repeat one sequence while the board is open and another after closing it.

**Expected:** Undo restores the preceding content and amendment state; Redo restores the change and its correct mark. Returning exactly to the issued value removes that pending difference. Hover on the resulting request name still obeys D3068. D3069, D3018 and the existing Undo contract.

**Disproof/risk:** Content returns but the thick line/dot remains, the mark uses the wrong amendment, or Undo updates only the hidden page. Do not substitute the browser’s text-undo keys for the app’s Undo.

**A15 — hidden page, week change, reload and sign-in**

**Pages/device:** Edit Schedule, board, Inputs and View-only; desktop and phone.

**Setup/actions:** Create a waiting request and emptied remark. Leave Edit Schedule, change the request through Inputs, wait beyond the page’s idle period, then return. Enter and leave the board. Move to another week and back using the visible navigation. Reload; sign out and back in within the same browser world.

**Expected:** On the first visible frame and once settled, the pages show the current saved words and correct mark. Hover still distinguishes older from newest; emptied lines retain their thickness. No touch should be needed to wake a missing mark. D3068, D3069 and the amendment-mark contract.

**Disproof/risk:** A stale underline survives, a mark disappears until scrolling, or reload changes its meaning. Verify a fixture fact after reopening before judging the result.

**A16 — issued, working, older-version and OIL views**

**Pages/device:** View-only Sched, Edit Schedule’s version view and board; desktop and phone.

**Setup/actions:** Publish AL1 containing a request change and an emptying. Publish AL2 containing an unrelated change, then leave another edit waiting. Compare the working and issued faces. As an admin, look back at AL1 and return. As a member, read the current issued day. Enter and leave the board’s OIL view. Inspect the issued print preview once; record export content if that route is exercised.

**Expected:** Issued views do not leak the waiting change. AL1’s marks are older on AL2, but newest when looking back at AL1. Read-only pages remain read-only. OIL view keeps its existing exceptions: names/badges unmarked there, “Changed in” retained. D2970, D2982, D3019. Print/export retain their existing content rules; record their exact appearance rather than inventing a new print style.

**Disproof/risk:** Hidden working-page styling affects the issued copy, version switching leaves stale lines, or OIL view introduces marks that are deliberately absent.

**A17 — marks beside History, warnings and open windows**

**Pages/device:** Edit Schedule and board; desktop and phone.

**Setup/actions:** Use a day with a waiting request, emptied remark and missing-time warning. Turn History on, inspect the relevant change, then turn it off. Open the request window and its Type legend; open and close Traffic separately. Exercise each offered close route, including Escape on desktop. Where a window allows the page behind it to work, press another visible item behind it.

**Expected:** History’s gold sign, warning outline, focus ring and amendment line remain distinguishable. Each window opens visibly, closes in the correct order and returns to the same page. Removing an overlay reveals the unchanged mark. D3068, D3069; existing window and focus contracts.

**Disproof/risk:** A mark is present but hidden, a close shuts the wrong window, a page behind a window changes selection without its contents following, or a phone press leaves a misleading tint.

**A18 — ordinary user journey, end to end**

**Pages/device:** Inputs, Edit Schedule, board and member View-only; desktop and phone.

**Setup/actions:** As a member, file an allowed own appointment. As an admin in the same browser world, find it on the schedule, open its request window, edit and save its remark, then edit through its programme row. Fold and reopen Personal Inputs. Close the board with Done. Undo and Redo one edit. Publish through the normal signing controls. Return as the member and read the issued result.

**Expected:** Every step visibly succeeds; both editing routes change the same request. Unmarked hints remain usable, waiting/newest lines survive mouse-over, and a cleared qualifying remark gets its 1.5px mark. Inputs, the schedule, change history and any applicable bell notice agree about the change. D3068, D3069, D739, D755; the standing plain-user round.

**Disproof/risk:** The narrow appearance checks pass while an everyday opening, saving, closing or return route fails. Check every opener/closer encountered, not merely whether the final values agree.

**Check against the walk lessons**

| Lesson | Coverage or reason it does not add a separate case |
|---|---|
| 1 | Four-state recipe; separate empty, filled, cancelled, rejected and read-only cases |
| 2 | No drag/swipe change; use visible navigation controls for these cases |
| 3 | Visible feedback and pictures after every decisive action |
| 4 | A17 presses behind windows that allow it |
| 5 | A05, A11 and A17 check focus/edited boxes against bars and overlays |
| 6 | Phone keyboard behaviour is observed; browser emulation is not claimed as physical-iPhone proof |
| 7 | No new mechanism following phone motion is being tested |
| 8 | Compare deciding close-ups with the approved amendment drawings; D3068/D3069 supply the latest differences |
| 9 | Measure alignment around each pictured row; include single/shared and pilot/WSO examples |
| 10 | A15 changes a hidden page and returns after idle, including WebKit’s first frame |
| 11 | Amendment age is determined by the day/version, not how much fits onscreen |
| 12 | A01–A05 and A17–A18 cover the distinct request-window openers |
| 13 | No pinch change; no pinch result claimed |
| 14 | A06–A11 use the searched box-family inventory, including separately drawn boxes |
| 15 | A17 and phone captures check pinned content remains opaque; no pinning redesign is claimed |
| 16 | After any encountered refusal, leave/re-enter and repeat the shown value before continuing |
| 17 | A18 folds/reopens Personal Inputs; verify the page still fits |
| 18 | A16 records print output if exercised; a browser preview does not prove the physical iPhone print dialog |
| 19 | A17 closes nested request-window content before its parent |
| 20 | No changed drag/swipe motion; A11 covers rapid consecutive editing actions |
| 21 | State the real-phone limitation; do not call an unreproduced phone fault fixed |
| 22 | Pictures and rendered marks, not merely the presence of a marked element |
| 23 | A01 distinguishes programme typing from request-window opening using the existing contract |
| 23b | Inspect surrounding layout and side-by-side controls in every deciding picture |
| 24 | No changed bar-position measurement; A17 checks reachability at the actual resting position |
| 25 | Build each qualifying row/box through controls; never rely only on convenient demo examples |
| 26 | No pinch/drag assertion; editing and navigation judged by what visibly happens |
| 27 | Compare neighbouring control positions through hover, focus, folding and refill; allow the ruled first “Changed in” line |
| 28 | Prove phone windows are onscreen before pressing their contents; no automatic scroll to rescue them |
| 29 | These two style changes do not depend on midnight; late-request setup uses a running clock |
| 30 | Immediate and settled phone pictures, pointer left at the tap |
| 31 | No viewport-height/scroll-containment change; these scenarios make no new claim about real-wheel behaviour at 125% |
| 32 | No open reading on D3068/D3069. Preserve the button/typing distinction; unresolved observations are recorded, not passed |
| 33 | Read pictured wording for its actual reader, particularly cancellation, rejection and read-only views |

The last two existing browser tests check a sampled request’s assigned mark states and one cleared remark. They do not establish that every real request route or separately drawn empty box receives the intended treatment. The scenarios above deliberately exercise those routes.

**Walk:** Not run; scenario design only.  
**Rulings:** None this session.  
**Excluded:** Screen-reader scenarios, colour-blind testing, non-admin schedulers, and defects confined to old stored demo data.

