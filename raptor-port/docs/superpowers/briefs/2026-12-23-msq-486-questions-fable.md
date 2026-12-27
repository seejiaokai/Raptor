# Fable's read of questions 5 to 13, the label mock-up and the note's place (chat 543, 23 Dec 26)

Read only; nothing changed, nothing run, no browser. **R** = read in the code or the picture, **J** = judged. Paths are under `raptor-port/` unless they start with `D:/`.

## 1. The table

| Q | Recommended now | Mine | Why, in one line |
|---|---|---|---|
| 5 label | A "+OIL?" / "+OIL" / "No OIL" | **A, with three changes to the drawing** | "+OIL" is his own word for OIL given (D1349: *"+OIL is commonly used"*) and the shortest. The grey, the widths and one sentence need fixing (§3). |
| 13 several people | A, yes | **A, more strongly** | The button now shows the answer, so a shared row with nothing would read as "no OIL question here". |
| 6 own drag | A, window follows | **A, widened: any change he makes himself, by any door** | The drag is one of about seven doors. One rule, built once where every change is saved. |
| 7 picks | A | **A** | Same rule as 6. |
| 8 Undo hands it back | clear everything unsaved (8A withdrawn) | **Agree: clear everything, ask nothing** | His own reason ("it's for another user") covers a picked date as much as a remark. |
| 9 several people | A, each person separately | **B and more: the window shows the saved input** | The answer to 8 already decides 9, unless a line is drawn between one person and several that his own reason does not support. |
| 10 title | A | **A** | Makes the title one rule: it shows what Save would write. |
| 11 number pad | A | **A, but told to him, not asked** | D4360 already rules it, and he misread the example (§3). |
| 12 somebody else first | A | **A, plus a third moment: at Save** | With a check every 30 seconds the stale question is usually met at Save. |
| Note's place | just under the top bar, never over a ✕ | **Agree in principle; the rule is incomplete** | On a phone the strip under the bar is often a window's own title and ✕ (§2, §3). |

### One rule for 6, 7, 8, 9 and 12
1. **Whose change.** A change he makes himself on this screen (Undo, Redo, a drag, a button on the List or the schedule): the open window follows it and asks nothing, with a note only where something of his was replaced. A change that arrives from somebody else never passes in silence: an untouched part updates, a part he changed asks, and a question that can no longer be answered closes with one sentence. Settles 6, 7 and 12.
2. **What is replaced.** Only the part that changed (D4359, D4360 as ruled). The one exception: if the change alters who the input is for, the window shows the saved input and everything unsaved is cleared, the note saying so. Settles 8 and 9.

He would answer two questions in place of five; with 11 told, the page drops from nine questions to five plus the note's place.

**Odd cases (J, against the code as read):**
- **A person swapped in a several-people input, then Undo:** who changed, so the window resets. This matches his reason in 8; under 9A the remark typed for the swapped-in man would stay.
- **A new input not saved yet:** not followed at all (`ui/InputWindow.tsx:509`, R). Nothing is saved, so no Undo reaches it.
- **Redo:** same as Undo; one counter covers both (`ui/undofollow.ts:10`, R).
- **A second tab or his phone:** counts as somebody else's and asks. This screen cannot know what he remembers.
- **The OIL question standing over the window:** his own Undo already closes it (`InputWindow.tsx:573-578`, R).
- **His own drag of a person on Edit Schedule with the window carried there:** who changed, so it resets. Today it says "Changed while this window was open: people — …" about his own drag (`InputWindow.tsx:566`, R).

**Cost of part 2, to tell him:**
- In question 9's example he picks Ace and takes Hex off again.
- A mistaken Undo followed by Redo no longer gives back what was unsaved. Under 9A as built it does.
- It clears typed work without "Discard what you typed?", where D3413 asks when an Undo would close the window. I judge that acceptable, because the window stays open and the note says so; it is his to confirm.
- It narrows "the rest stays" in D4359 and D4360 for a change of people, and answers D4359's third and fourth open readings the other way from the build.
- Code: `InputWindow.tsx:557-566` and `:594-617`, the own-Undo branch of `ui/peoplepick-model.ts:58 followPeople`, `ui/undofollow.ts:24 replacedSays`. Tests in `ui/msq-input-window-people.test.tsx` turn round (D4303).
- It removes code: three sub-rules for people become one.

**If he prefers least loss (9A):** 8 must then be worded "only where the input has one person before and one after", and the page must say a swap inside a shared input keeps the remark.

## 2. Places touched, by question

### 5 and 13, the label
| Place | Mark |
|---|---|
| `ui/InputsPage.tsx:1064-1066` "OIL" and `:1073-1077` "OIL?", the List's buttons (R) | must change |
| `ui/InputsPage.tsx:491 oilTag`: drop `!several(r)` for 13A (R) | must change |
| `ui/InputCard.tsx:82`, the "OIL?" tag on the phone's List and the opened day (R) | must change (one mark, one look) |
| Styles: `scheduler/14-input-editors.css:274-277`, `18-oil-board.css:201`; a new look for "No OIL"; `25-inputs-calendar.css:358` unchanged (R) | must change |
| Tests pinning the words: `ui/inputslist.test.tsx:414, 441`; `ui/inputsday.test.tsx:548`; `ui/batch2.test.tsx:270`; `e2e/look-keys.spec.ts:153-181` (worst card with LATE and the tag); `e2e/inputs-batch2.spec.ts:439-441` (the button's box) (R) | must change; name each in the closing report (D4303) |
| Documents: `docs/word-list.md:126`; `docs/ui-contracts.md:5304, 7269-7270, 7297, 12365, 12706-12707`; `docs/feature-impact.md:178`; `docs/engine-rules.md:2712, 2736, 2776, 3506, 4879`; the OIL and Inputs rulings pages (homes of D777, D4356) (R) | must change |
| `state/inputsqn.ts:220`, an internal line naming the button (R) | must change (wording only) |
| `ui/InputWindow.tsx:1514, 1531`: the window's field headed bare "OIL" ("credited on…", "Not answered yet…"), in a window whose Type can be OIL (R) | put to him: head it "+OIL" too |
| `ui/OilDayList.tsx:259`: window titled "OIL — <dates>" (R) | put to him |
| `ui/inputedit.tsx:971`: "Weekend/PH work — confirm your OIL" (R) | put to him, low |
| Hover words: `InputsPage.tsx:1065` "Change the OIL decision" (R) | put to him: reuse the window's own line, `ui/inputedit.tsx:1204-1215` ("credited on 2 of 3 non-working days") |
| "OIL decision updated" (`InputsPage.tsx:541`) against "OIL answer saved" (`InputWindow.tsx:863`): two words for one thing (R) | leave; for the wording pass |
| Phone card once answered: no tag (`InputCard.tsx:82`; `D:/raptor-work/543/look/p-oil-A.png`, Cinder and Drifter) (R) | put to him in one line: the desktop now shows the answer, the phone does not. I would leave it. |
| Bell lines `state/notices.ts:1329, 1487`; the "Answer OIL" bar; `ui/OilConfirm.tsx:158, 171-174`; History `state/changelines.ts:110` ("earns OIL"); Edit Schedule "OIL Earn" `ui/SchedBoard.tsx:734`, `ui/oilmode.ts:551, 558, 646`; Leave War `leavewar/engine/counters.ts:444`, `leavewar/state/store.ts:6145`, `leavewar/ui/DayList.tsx:388, 512` (R) | leave: sentences, or already clear |
| Help: `ui/HelpPage.tsx` has no "OIL" at all. Exports: the List has none. `docs/find-your-way.md`: no route names the button (R) | leave; the builder decides whether a route is due (D4372) |

### 6, 7, 8, 9
| Place | Mark |
|---|---|
| `ui/InputWindow.tsx:523`: "his" is known only by the Undo/Redo counter; every other change, his own included, is treated as somebody else's (R) | must change for 6A |
| Doors that change an input behind its window: `ui/caldrag.ts:187` (the drag in question 6); `ui/drag.ts:235` and `ui/interactions.ts:1568` (a person dragged on the schedule); `ui/reqdoor.ts:214, 315, 380`; `ui/InputsCal.tsx:1013, 1022, 1026`; `ui/InputsPage.tsx:541` (the List's OIL button); `ui/MedMoveConfirm.tsx:53` (R) | must hold for all. Mark "his" once at the shared save, not door by door (J) |
| `docs/superpowers/plans/2026-12-22-undo-boxes-design.md`: §1 (the mark is raised only by Undo and Redo), §2 (people, line 57; "Cinder's remark with Hex back: nothing asked, the remark in sight", line 62; the guarding test "…the input dragged: the question still stands", line 73) (R) | must change with 6A and with part 2 |
| D4360's other places (`docs/superpowers/briefs/2026-12-22-undo-boxes-list.md`): "Change a holiday" can also be changed from the Leave War's event window while the Calendar window stays open (J, not traced) | put to him as part of rule 1: "your own change by any door", not only Undo |
| SANS offers use the same window (`InputWindow.tsx:1228-1230` comment, R) | part 2 holds there too |
| Admin → Users rows, Display's colour slide, the war's drag window (D4360's exceptions) | leave |
| Rulings: answers D4359's four open readings and D4360's first two; narrows both for a change of people | record at the round's end |

### 10
`InputWindow.tsx:1226-1240, 1745` (R): must change. The comment there says the title shows what is saved; after 10A it shows what Save would write, as it already does where no calendar is drawn. No other window found with a date picker for a saved thing (J).

### 11
`ui/topstate.ts:490-494 offCaret` (R) knows only the schedule's boxes; with [UNDO-SMALL-ONES]. Answers D4360's third reading.

### 12
`ui/oilkey.ts:18` (the sentence), `InputWindow.tsx:573-578` (closes silently), `InputsPage.tsx:535-537` (asks again silently) (R). With [INPUT-RACES-DB] and [INPUT-CHOICE-POPUP].

### The note
| Place | What a note under the bar would do | Mark |
|---|---|---|
| `ui/toast.ts:106-131`: on a phone with a shell window up, the note stands 10px from the top (R) | Today it hides the whole top bar for 2.6 to 12 seconds (`toast.ts:416`; an Undo note about 4.5 to 6). Presses still pass through it to the hidden buttons (`toast.ts:373`). | must change |
| The Calendar window on a phone starts 54px down, just under the 48px bar, "so Undo and Redo stay in reach" (`scheduler/23-days.css:166-171`) (R) | The worst case today: the note hides the very Undo that window was built around. Under the bar is that window's title and ✕. | needs a second place: under the window's title strip |
| A tall window covers the bar (`22-float-windows.css:52, 59`; `25-inputs-calendar.css:548`) (R) | Today's note lies over its title and ✕. | same |
| "Saving…" floats just under the bar's right end (`17-save-status.css:17`); every Undo starts a save (R) | Covered for about a third of a second. | leave; say so |
| "Not saved", "Not kept" and the OIL bar are inside the bar's own box now (`17-save-status.css:48-53, 126`; `ui/OilWaitSheet.tsx:21, 105-110`) (R) | Clear, if the place is measured from the bar's foot as `toast.ts:251-253` does for the guard's note. | must be measured, never a fixed number |
| Leave War sheets and the schedule's dialogs keep the note at the foot, over their buttons (`toast.ts:92-94`; `NOTE_X` at `:172` already lists their ✕) (R) | Unchanged unless he says. | put to him: the same rule for every window |
| Scheduler Board and the OIL tracker have their own bar (`.sb-top`, `toast.ts:251`) (R) | "Under the bar" must mean that bar there. | must change with it |
| Inputs page (drawn): covers the Inputs / SANS / Medical tabs; a two-line note also reaches "+ Input". Leave War: its own row under the bar. Tracker: its header row with "✓ Save changes" (J, not seen) | A few seconds; presses pass through. | leave |
| D4252's grey-Undo note "at the foot": with a window up it would go to the top, over the Undo just tapped (J) | Under the bar cures it. | settle in the same build |
| Tests pinning the place: `ui/toastplace.test.tsx`, `ui/msq-guard-note.test.tsx`, `e2e/inputs-batch2.spec.ts`, `e2e/schedule-tab.spec.ts` (R, by search) | | must change |
| Rulings: changes D731 (1) ("at the TOP") and D828's third reading | | his yes needed |

**Suggested rule (J):** on a phone with any window up, the note stands just under the top bar, or just under a window's title strip where one stands there; never on the bar's buttons, a ✕ or a window's foot buttons.

## 3. The mock-up and the page: faults

**The label, as a designer (pictures `oil-A.png`, `oilcard-A.png`, `d-oil-A.png`):**
- **Clear at a glance?** Yes for "+OIL?" (loudest, white) and "No OIL".
- **"+OIL" beside the TYPE "OIL"?** It reads apart: another column, an outlined button against a grey pill, and the plus. One risk (J): "+ Input" on the same page means "add", so "+OIL" can read as an action. The hover should carry the meaning.
- **Grey "No OIL":** wrong as drawn. Grey means "cannot press" in this app (the grey Undo), and this button can be pressed. Keep the same outline as "+OIL" with quieter letters.
- **Widths:** the three buttons are three widths in one column. Give them one width (his lesson 103, D2644).
- **Phone card with LATE:** fine. "+OIL?" is about 47px against about 78px for "Earns OIL?", so B pushes names to a second line far more often. Check on his iPhone, whose letters are wider.
- **Simpler still?** Showing the sign only while a day needs an answer, and nothing after (as the phone does), would remove question 13 and the List's second door for changing an answer. It loses "who earns" at a glance, which is what he asked for. Not recommended; worth one line to him.
- **A or B on vocabulary:** B's "earns" is the app's word for OIL from work (History, OIL Earn, the warnings). A is his own word and far shorter. Keep A and put "earns" in the hover.

**Untrue or misleading:**
1. `D:/raptor-work/543/page/mk-page.mjs:63-69, 127`: still says "I recommend A for all nine" and "8A. Yes, it stays, Recommended". 8A is withdrawn.
2. `mk-page.mjs:86` (question 11): he read "On Wed 22 Jul … On Fri 24 Jul" as two days of work, hence "he would have logged off by then". They are two columns in one sitting. Reword: "In one sitting he types 40 in the column for Wed 22 Jul, then 38 in the column for Fri 24 Jul".
3. `mk-page.mjs:44, 47-48`: "+OIL? nobody has answered yet". In the code it shows while any day still needs an answer, and only to someone who may answer (`InputsPage.tsx:491`; D4356). Say "a day still needs an answer".
4. `mk-page.mjs:47`: "Your Leave War already says '+OIL' for earned". "+OIL" heads the OIL balance column (`leavewar/engine/counters.ts:444, 504-511`) and names the hand-grant panel (`leavewar/state/store.ts:6145`). Say "heads its OIL column '+OIL −OIL'".
5. Not said on the page: a Yes on a day not yet published has not credited anything; the credit is written from the published day (`engine/oilev.ts:9-15`, head comment only; `engine/validate.ts:1695`; not traced). "+OIL" reads as "credited" slightly early. One line to him, or "will earn" in the hover.
6. `oil-A.png`, `oil-B.png`, `oil-today.png`: rows run 17, 18, 18, 14 Jul under "START ▲". The first three are just-saved rows held at the top. Say so, or use rows in order.
7. Question 13's picture `list.png` shows Drifter's duty on 16 Jul; question 5 has it on 18 Jul. Two worlds for one name on one page. The shared duty "16 to 18 Jul" shows only "16 Jul 08:00" because the END column is cut.
8. `D:/raptor-work/543/note-place.png`:
 - It shows only the easy case, a short window on Inputs.
 - The window itself is cut off, so he cannot see why the note is up there.
 - The note half-covers the tab row, with the tab's blue edge showing under it.
 - It needs the Calendar window and a two-line note beside it, and "Today / Drawn, phone" on the pictures.
9. `mk-page.mjs:93` (question 12): "At that moment … the question closes". With the 30-second check it closes up to 30 seconds later, or he meets it at Save.
10. `mk-page.mjs:72`: Echo and Ace have no role in brackets anywhere; later mentions of Hex and Cinder in 8 and 9 are bare (D2833: every mention).
11. A stale code comment, `ui/toast.ts:122-126`: says the OIL bar "stands at the foot" and the note "sits just above it". The bar is on the top bar now and `placeToast` has no such step. Fix in the same change.

**Checked and true (R):** the words of 6 (the box, Save refused: `InputWindow.tsx:644, 1765-1782`), 8 (the remark stays: `p-swap-2-undone.png`, `InputWindow.tsx:497-499`), 13 (no button once answered for several; one answer for all), 10, 12's two silent moments, and the host's account of why the note covers Undo.

## 4. The database (others' changes arrive every 30 seconds, D356)
- **Rule 1 fits, on two conditions for the build.** "His" must mean "made on this screen", never "made under his name": his own change from his phone arrives like anyone's. And his own save coming back in the next check must not be taken for somebody else's, or the box asks him about his own change.
- **12:** the other admin's answer can sit unseen for up to 30 seconds, longer with the tab in the background. His Save must be checked against the database at the moment of writing, or the later answer silently overwrites the earlier one and its sign-off names. Add to [INPUT-RACES-DB].
- **8 and 9:** unaffected; where somebody else changed the input since, his Undo refuses and names them (D148).
- **11:** "saved first, then undone" becomes two writes. Harmless.
- **5, 10, 13:** nothing.
- **The note:** more notes will arrive unprompted (a take-over, fast sync switching off). The same place rule should carry them; look again at the database step.

## 5. What I skipped
- The Leave War's Required number pad code (11's "today" taken from the page and D4360).
- The other 16 places of D4360 one by one, and whether each has a second door.
- `followPeople`'s body; the tests' bodies (found by search only).
- When exactly an input's Yes becomes a credit (head comment and one warning text only).
- The Tracker's header layout on a phone.
- Whether the Inputs calendar can be dragged on a phone.
- The pictures `title.png`, `oilq.png`, `picks.png`, `swap.png`, `peoplenote.png`, `sans1.png`, `sans2.png` as cut for the page (I saw the walk's originals of two).
- The page's CSS and `index.html`.
- No words drafted for the app: they are Opus's to draft and a fresh Opus's to review (D4345).
- Nothing was pressed; every "would" above is from reading.
