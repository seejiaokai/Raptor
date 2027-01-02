# The red words of "Edit presets", and what counts as a changed box: a fresh Fable's redesign (chat 730, 2 Jan 27)

Order: `D:/raptor-work/730/fable/order2.md`. Mends S10 (fault A) and S4 (fault B) of pull request 1122 had each failed once. **Built by Opus, 2 Jan 27:** A's parts 1 and 3, and B whole, **B taken out again the same hour** (its fresh readers found a road it opened itself; [EVENT-WINDOW-LEADS] 63); tests `src/leavewar/ui/eventpreset-words.test.tsx`. **Not built: A's part 2** (the press on ✕, "Reset to standard", a kind or ＋ held over refused words, one more press). It changes
what a press does, in a rare case, and A is cured without it; named to him with his look. Its FIND 6 is [EVENT-PICKED-PRESET], FIND 7 is [EVENT-WINDOW-LEADS] 62. The report, as handed back:

**Redesign of the presets' red words (A) and of what counts as a changed Name (B). A design only: nothing in the project was changed, built, staged or committed. Thinking: high.**

What I ran: the second reader's file `D:/raptor-work/730/read-FIXB2/raptor-port/src/leavewar/zz-730-fixb2/press.test.tsx` in its own copy (same `EventSheet.tsx` as the branch): 4 of 8 fail, as the order says (Done ×2, ✕ in the same press, the suggested name then Undo). For B I also ran a hand-made model of the count, `D:/raptor-work/730/fable/model.mjs`. Everything else is from reading `D:/raptor-work/chats/Raptor/jovial-faraday-ec42f4/raptor-port/src/leavewar/ui/EventSheet.tsx`, `state/store.ts`, `engine/eventdefs.ts`, `engine/presetkeep.ts` and `ui/sheetcount.ts`.

---

## Fault A

### Cause
The window already has one careful road for a box's own result: it waits for the end of the press (`waits`, told by `tell`). Both mends went round that road.
- **A1:** mend 2 hides the words in the drawing itself (`problem`, line 220) the moment the list is another, so they go under a held press.
- **A2:** mend 2 stamps the list when the words are *said*, not when the refusal was *met*. The press's own click (✕, Reset) acts between those two moments.
- **Under both:** a press may meet a reason and then still act on the presets. Only Done, ‹, outside, Escape, Undo and Redo are held.

### The design, three parts
Part 1 is needed whatever else is chosen. Part 2 is the state refused, and I recommend it. Part 3 is what A2 needs if Part 2 is not taken; with Part 2 it is insurance for one road.

**Part 1. The words go at the next change of the presets, never before the press is over (cures A1, keeps mend 2's aim).**
- `refused.of` and its stamping in `setProblem` stay. Its meaning: the list the words were said over.
- **Taken out:** the hiding in the drawing. `problem` becomes `refused[view]`.
- **Added:** the words are *cleared*, once and for good, so they can never come back by themselves.

```ts
const stale = (r: typeof refused) => (r.types && r.of !== getState().eventDefs ? { ...r, types: '' } : r)
// in `tell`, after `w?.()` has spoken:
setRefused(stale)
// beside showProblem:
useLayoutEffect(() => { if (view === 'types' && !pressing.current) setRefused(stale) }, [view, defs])
```

- With no press going on (a click's own handler, Undo's timer, the keys) the effect clears at once. Inside a press it does nothing, and `tell` clears at the press's end.
- `says`, `waits`, `showProblem` and `sayProblem` are untouched.
- Do not route the clear through `showProblem('')`: outside a press it sets `waits` to null and would throw away a reason still waiting to be said.

**Part 2. The press that met a reason does nothing else: the hold, widened to the four presses that write the presets.**
- `boxDone`: `typesErr.current = err && (pressing.current || leaving.current) ? err : ''`.
- ✕, "Reset to standard" and a preset's kind: `if (!heldOnce()) …` in front of each `onClick`.
- ＋: `AddType` gets `held={heldOnce}`, asked on the button's click only, never on Enter in its boxes.
- `heldOnce` leaves only a box that saves itself (`a.matches('[data-saves-itself]')` in place of `a.tagName === 'INPUT'`), so ＋ on an iPhone does not fold the keys of the add row. For Done, ‹, outside and Undo nothing changes: the view turns, the window closes, or `offCaret` leaves the box itself.
- Result, the same in every order of a press: the box with the keys is left first. Accepted, it is saved and the press acts on the saved list. Refused, that press only puts the old words back and says why; the next press acts.
- **Cost:** one more press, only where he types words that are refused and goes straight to ✕, Reset, a kind or ＋. The readers' three A2 tests expect PH deleted by that press, so they would be re-pointed.
- **Why I recommend it:**
  - The order words the ruling as "a reason holds the press that met it, once", and this is that sentence kept for every press.
  - A reason is then always true when said and always there to be read.
  - Nothing typed is dropped without a word.
  - Today the outcome depends on when the device leaves the box. Where a tap on a button leaves the keys in the box (the comments say an iPhone does), ✕ deletes PH first and the box later saves "PH", and "Reset to standard" is followed by a rename. The hold ends that.

**Part 3. Ask again as the words are about to be said.**
- `boxDone(err, still)` → `showProblem(err, still)` → `sayProblem(err, still)`.
- `sayProblem` starts `if (err && still && !still()) return`, and asks the same again after the discard card's "Keep editing".
- `still` for the two boxes (`updateEventDef` is pure and exported by `../engine`):

```ts
() => { const now = getState().eventDefs; return updateEventDef(now, now.findIndex(x => x.name === d.name), patch) === err }
```

- A preset that is gone, or words no longer refused, means nothing is said and **nothing is saved**.
- **The reader's question, judged: do not save what he typed.** Three reasons:
  - The box already shows the old name again, so a name saved later by a timer is a value coming back by itself.
  - A rename rewrites what every event of that name is, in every year (`presetkeep.ts`).
  - After "Reset to standard" the list would not be standard.
- Not saying is enough only as the fallback: without Part 2 the typed name is dropped with no word whenever the press removed what was in its way.

### Nearby cases
"Hold" means with Part 2; "no hold" means Parts 1 and 3 alone.
1. **Name and letters:** both go through `boxDone` with their own `still`. The letters' reason depends on no other preset, so it stays true while its preset stands.
2. **✕ of the preset in the way.** Hold: nothing deleted, the reason after the click, the next ✕ deletes and the words go in that click. No hold: deleted, nothing said, the typed words dropped.
3. **✕ of another preset.** Hold: held. No hold: deleted, then the reason is said, still true. This is the reader's warning, answered.
4. **Reset.** As 2 where the preset in the way was an added one or the row typed in is itself reset away; as 3 otherwise.
5. **The ＋ row's refusal:** said in its own click, so it never waits. It goes at the next change of the list (any ✕, Reset, Undo) or of its own boxes, as today.
6. **A preset's kind.** Words standing: they go in that click. A refused box in the same press: held (hold), or the kind changes and the reason is said after (no hold, as today).
7. **Undo and Redo, both orders:** a refused box is held, as built and unchanged. An accepted box is saved, the words stand until the click, the step runs and the words go. Words from an earlier press go right after the step.
8. **Words from an earlier press** never hold and go at the next change, after the press. Words met by this press wait for its end.
9. **Mouse held:** nothing comes or goes however long. **Finger:** the same, at its click. **Tab, then Enter on ✕:** the reason is said at the Tab; Enter deletes at once and the words go with it, no hold. **Dragged off:** the reason 0.7 s after the lift, asked again first.
10. **"Discard what you typed?" at the same press:** the reason waits behind the card and is asked again after "Keep editing".
11. **Another person's change:** cannot happen today. By Part 1 the words would go, outside a press at once.

### Tests to write
Three orders of a press:
- **M:** pointerdown, mousedown + the box left, (wait), pointerup, mouseup, click.
- **F:** pointerdown, pointerup, mousedown, the box left, mouseup, click.
- **I:** pointerdown, pointerup, click with the keys still in the box, the box left afterwards.

1. **A1.** Words standing, name put right. M held 1.6 s on Done, ‹, another preset's kind, another preset's ✕, Reset: the words are there while held and gone after the click. F the same, checked before the click. These are the three in `eventover.test.tsx` and the second reader's two.
2. **The standing words' own cause renamed.** "Holiday" typed in PH's own name, M held on Done: the words stand while held.
3. **A2, in M, F and I.** "PH" in Off day's box, ✕ on PH.
   - Hold: PH stays, no words before the click, the reason after it, the box reads "Off day". A second ✕: PH gone and the words gone in that click.
   - No hold: PH gone, no words at any moment.
4. **The same by Reset** with an added "Camp" in the way.
5. **✕ of an unrelated preset.** Hold: held. No hold: the reason is said after the click.
6. **An earlier reason standing** ("needs a name"), plus a refused box and a ✕ in one press: the new reason is said, not lost. This is the trap named in Part 1.
7. **Dragged off Done** with "PH" in the box, then within 0.7 s a click on PH's ✕: PH gone, no words ever. On Work's ✕ instead: the reason after that click.
8. **Undo takes "Camp" away:** the words go (exists). Redo brings Camp back: the words do not return.
9. **Tab out** (the reason at once), **Enter on PH's ✕:** deleted at once, words gone.
10. **Hold only.** A kind and ＋ over a refused box in M, F and I: nothing changes, the reason, the next press acts. ＋ by Enter with nothing refused: adds, and the keys stay in the add box.
11. **A press on nothing** inside the window over a refused box, then Escape within 0.7 s: held once, the reason said.

### What it does not cover
- A real iPhone's order of leaving the box: please measure a tap on ✕ with the keys in a preset's box.
- The 23 px move itself: it still happens, after the press.
- A quick second press after a held one acts, as ruled.
- A press that ends with no pointerup.
- FIND 7 below.

### What would make me call it wrong
- A road by which the list changes inside a press other than the box that press left.
- His wanting ✕ to act in the very press that met the reason: then Parts 1 and 3 alone.
- A real device leaving the box before pointerdown.
- Test 8 failing: the words came back.

---

## Fault B

### Cause
The count asks what each control *shows*, and treats any preset's name in the Name as nothing (`nameBox`). Save writes the exact words (`textNow`: the Name, else the lit preset's own spelling). The two part wherever the name is a preset's in other capitals or spacing, or empty. Mend 1 patched one of those places (capitals he types).

The model shows the rest as built, over every order of up to three acts:
- **Nothing counted:** the Name emptied on any preset-named event, and "PH" tagged Off day typed over as "SC".
- **Counted though Save writes the same:** a space typed at either end.
- **One act counted two:** a preset's name typed over an own name.

### The design
The Name counts where Save would write another name, unless that name is only the preset row's doing. It replaces `nameBox`, `respelt` and the first entry of `evBoxes` (lines 394 to 403); the other entries and `evOpened` stay.

```ts
const openLit = typeof openPick === 'number' ? defs[openPick] : undefined
const nameWas = openText.trim() || (openLit ? openLit.name : '')
const rowBox = (pressed !== null || named >= 0) && pick !== openPick
const rowsName = rowBox && !!preset && (text.trim() ? named === pick : presetNamed(defs, openText) >= 0 || !openText.trim())
const evBoxes: unknown[] = [
  textNow !== nameWas && !rowsName,
  rowBox,
  pick === 'other' && otherKind !== (openPick === 'other' ? kindOf(orig) : kindAt),
  (gridTyped ? grid : openGrid) !== openGrid, scope, mode, range,
]
```

- `rowsName` says the name is the preset row's doing in two cases: the lit preset's own name was typed, in any capitals; or the Name is empty under the lit preset where the event had no name of its own to lose.
- The third line is the same rule for the Kind row. An event opened under "Other…" is compared with its own kind, as Save does; the carried-in kind counts only where it opened on a preset. It closes FIND 5 and can be left out if you want B to be the Name alone.
- In the model this rule gives none of the four faults: one act never counts two, never more boxes than acts, Save writing something else always counts, Save writing the same never counts.
- The pinned tests in `g1-sheet-count-b.test.tsx` and the capitals tests in `eventwindow-presses.test.tsx` keep their numbers, checked by hand.

### Nearby cases
- **Typed and typed back:** 0.
- **A space at either end:** 0 (today 1). **Two spaces inside:** 1, because Save writes them.
- **Another preset pressed:** 1. **Then the first again:** 0, but 1 where the event was "ph", since Save would write "PH".
- **The same preset pressed:** 0.
- **"Other…":** 1. **Then the Name emptied or respelt:** 2 (today 1).
- **A preset renamed behind the window:** the untouched event counts 0, both sides read by the presets of now.
- **A new event:** "PH" or "ph" typed is 1; a preset pressed and then a name of his own is 2.
- **A change from today:** a preset's name typed over an own name ("Visit" to "PH") is 1, not 2. This follows the pinned test's own words, "one act, one box".

### Tests to write
1. **The fault.** Saved "ph", open, Name emptied: 1. PH pressed: 1. "XY" in On grid: 2. Undo: the question first, the event still "ph". Save instead writes "PH" and "XY".
2. **Saved "PH", Name emptied:** 1. PH pressed: 0, and Save writes nothing.
3. **The spaces and the two-spaces cases** above.
4. **Saved "ph":** SC then PH: 1.
5. **"Visit":** "PH" typed: 1. PH pressed and the Name emptied: 2.
6. **"PH" tagged Off day:** "SC" typed: 1.
7. **"Visit":** PH, then "Other…": 1, and Save writes the kind.
8. **One table test**, the model turned into a test on the real window: from each opened event, every order of up to three acts. One act never counts two, and wherever Save would write something else the count is not 0. This is the guard against a fourth patch.

### What it does not cover
- Two acts that end where one act would are counted as one.
- On grid and the day boxes are untouched. I read On grid against Save and found it agrees.
- FIND 6.

### What would make me call it wrong
- A pinned test that needs one act to count two.
- Save's name ever being worked out another way than `textNow`; the count now leans on it, on purpose.
- The model differing from the window: test 8 settles that.

---

## A real browser, please
- The iPhone order in "What it does not cover" for A.
- FIND 7.
- After the build, a mouse held on Done over A1 at his 125% display.

FIND 1 | TODAY | an admin ; Leave War → ⚙ → Events… → an event → Edit presets ; type "PH" over "Off day", click elsewhere (the red words stand), type "Day off" over it, press Done and hold the mouse: the red words go and Done moves while held (the tests, run) | D2030: breaks it
FIND 2 | TODAY | an admin ; the same window ; type "PH" over "Off day" and, the keys still in the box, click ✕ on PH's row: PH is deleted and "PH is already an event type" is then said (the test, run)
FIND 3 | TODAY | an admin, on a phone or tablet ; Events… → an event saved as "ph" ; empty Name, press the preset PH, type "XY" in On grid, tap Undo: the window closes with nothing asked (the test, run) | D3413: breaks it
FIND 4 | TODAY | an admin, on a phone or tablet ; Events… → an event "PH" ; empty Name, type "XY" in On grid, tap Undo: closes with nothing asked; the same for an event "PH" made an Off day under Other… and typed over as "SC" (read in the code and the model, not pressed) | D3413: breaks it
FIND 5 | TODAY | an admin, on a phone or tablet ; Events… → an event "Visit" (a note) ; press PH, press Other…, type "XY" in On grid, tap Undo: closes with nothing asked, though Save would have made it a public holiday (read in the code and the model, not pressed) | D3413: breaks it
FIND 6 | TODAY | an admin ; an event's window ; press a preset that is not the last, Edit presets, ✕ a preset above it, Done: the preset after it is lit and Save writes that one; the window keeps his pick by its place in the list (read in the code, not pressed)
FIND 7 | TODAY | an admin, by the mouse ; Edit presets ; type a new, accepted name in a preset's box and click that same row's ✕ or kind: the row is rebuilt as the name is saved, so the click is lost, and by Tab the keys land on nothing (read in the code, `key={d.name}`; wants a real browser)
HIS TO DECIDE: where words that are refused are still in a preset's box and he presses ✕, Reset, a kind or ＋, should that press only put the old words back and say why, as Done does (one more press; recommended), or act, with a reason it made untrue simply not said and the typed words dropped?
