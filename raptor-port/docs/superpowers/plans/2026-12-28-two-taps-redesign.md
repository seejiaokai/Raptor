# Two taps in OIL Earn, and second taps round the left-out note: the redesign (28 Dec 26, chat 623)

[ASTRA-LOOK-BACK-FAULTS]. By a fresh helper, after three blind readers found the other half of a fault the same night's cure had mended by half (D4340). Built the same day in
place of that cure: `src/ui/oilmode.ts toggleOilPerson`, `src/leavewar/ui/apprnote.ts`, `BidPicker.tsx`, `state/store.ts grantOilDays`; pinned by `ui/oiltwotaps.test.tsx`,
`leavewar/ui/givetwice.test.tsx`, `rangeamount.test.tsx`. Test names below are the design's own (`design-table`, `give-twice`, `amount`, `passC`).

## 1. Piece 1

**Cause.** A tap chooses between "store the opposite" and "store nothing" by comparing the wanted answer with the rule as it reads at that moment, so a decision that says the same as the rule cannot be told from no decision: the tap away stores the opposite, the tap back finds the rule agreeing and stores nothing. Tonight's cure remembered that beside a refusal only.

**A memory is needed.** With only nothing, credit and refusal, under "rule says yes" two states are lit and one is dark, so no tap rule can pair them. One bit is enough, and only one level deep.

**Design**, replacing tonight's lines in `ui/oilmode.ts toggleOilPerson` (same field `kept`, wider meaning: "the decision beside it was tapped over the opposite decision"):

```ts
const over = !!stood && (stood === 'allow') !== dflt   // what stands says other than the rule
const mem = over && !!dec.kept && dec.kept[k] === 1
if (dec.kept) delete dec.kept[k]                        // spent by every tap on its puck
if (over && !mem) delete dec.people[k]
else {
  if (stood && !over) { dec.kept = dec.kept || {}; dec.kept[k] = 1 }
  dec.people[k] = want ? 'allow' : 'deny'               // + the `pa` stamp, as now
}
```
`stood`, `want`, `dflt` are read as now (`stood` from the pruned evidence). In `tidyDay`: `dec.people[k] == null` in place of `!== 'deny'`. `oilev.ts` `drop`, `overlay.ts stripOilSwitches` and `oilDecisionsKey` need no change; reword the `kept` comment.

The four branches:
- Nothing stands: store the opposite of the rule, no memory.
- A decision stands that agrees with the rule: store the opposite, with the memory.
- A decision stands against the rule, memory beside it: store the opposite (the one it replaced), memory spent.
- A decision stands against the rule, no memory: delete it.

**What the memory may never do, and what holds it:**
- **Credit or refuse:** only `toggleOilPerson` reads it.
- **Read as a change:** it is outside the compared key, and never written without its decision.
- **Come back from an earlier holding:** it is read only beside a decision that stands after the hand-over prune, and deleted first on every tap.
- **Be left behind:** `tidyDay`, `stripOilSwitches` and the prune drop it with its decision.

**Weighed and refused:**
- Always store the tapped answer, no memory: somebody nobody decided about ends with a stored credit after two taps.
- A fourth decision value inside the compared key: dropping a void memory would read 1 pending with no OIL moved.
- Two independent answers, one per rule value: a perfect pair, but a refusal over a credit turns back into the credit when he leaves MAIN, with no tap.
- Dropping a decision when the rule comes to agree with it: that is the first fault.
- A second tap that runs Undo: lost at reload, wrong after any other step.

## 2. The table (Y/N = the rule; m = memory)

| Stands | Rule | Tap 1 | Tap 2 |
|---|---|---|---|
| nothing | Y | refusal | nothing |
| nothing | N | credit | nothing |
| credit | N | nothing | credit |
| credit | Y (Blade) | refusal+m | credit |
| refusal | Y | nothing | refusal |
| refusal | N (Ranger) | credit+m | refusal |
| refusal+m | Y | credit | refusal+m |
| credit+m | N | refusal | credit+m |
| refusal+m | N (m void) | credit+m | refusal |
| credit+m | Y (m void) | refusal+m | credit |

- **Three and four taps:** three are one, four are none.
- **Rule moved between the taps:** the puck always flips; where nothing stored could flip it, a decision is stored (a deliberate tap).
- **The one loss:** a memory already void (last two rows) is dropped by two taps. The decision, the key and the OIL under any later row change are the same; only a third tap after a later rule move differs, and it follows his last tap under each rule.

**Proved** in `design-table.test.tsx`: 6 pass with the design, 5 fail on tonight's code.
- Every road of 7 taps and MAIN moves from both starts: each tap flips; two taps keep the decision, key, figure, the stored day byte for byte (a void memory aside) and the OIL after a further move; nobody decided leaves nothing stored.
- Every road of 5, then published: one tap reads 1 pending and drops the names, two and six taps read 0 with the names.
- Week reload, Undo and Redo with the memory standing.
- A voided decision with a memory brings nothing back.

Also passing with the design: `board`, `refusal`, `twotaps`, `twotaps-live`, `oilseatrow` (12), `oilkeepcredit` (9 of 10, see 4). That covers the flying AVALON line and the row switched on for everyone.

**Read only, not run:**
- A plan or a published version loaded: `oild` is cloned whole, so the pair travels together.
- He leaves the row or the day, or the row is cut: the pair stays inert exactly as the decision already does.
- Under the row's switch set to off, or the day's switch: the tap is refused before any write.
- The ALL AVAIL window's taps: same function.

## 3. Piece 2

**Cause.** The rule "the second tap of a double tap presses nothing on what arrives" was hung on one button of the note, when it belongs to the note's arriving and leaving.

**The two taps (piece 1) CHANGED too:** one remembered decision was not enough, so `kept` counts them. Two fresh redesigns, blind to each other (D4597),
reached the same count; the one built is `ui/oilmode.ts toggleOilPerson`, its proof `ui/oiltwotapsall.test.tsx`, and the other's proof passed on it.

**CHANGED the same day, after the fix round's reads:** the two calls are handed to the hook by `OilLeftNote.tsx` alone (`oncePress`). In the hook they
stood on the Approvals page too and ate a quick press on a neighbouring line, which that page's own guard spares (D4036, D4062).

**Design, as first built.** In `leavewar/ui/apprnote.ts useDecisionNote`:
- `show()` calls `eatAnswerTwin(() => false)` after its `step !== undoMark()` guard.
- `take()` calls it before `retire()`.
- `OilLeftNote.tsx` loses its own call, `nothingStood` and the import.

Every press that brings a note or takes it, from either window, by mouse or finger, is then one press. Any later note built on the hook has it untold.

- **No dead moment:** it is armed only during a pointer's own press, so a key, a timer or a save's answer arms nothing. It eats only the same pointer within 24 px and half a second of his seeing it.
- **Proved:** your `give-twice` 6 of 6, including "90 px away: Undo works". `passC`'s four double taps and its control pass. `dragoildeleted` 15, `m4list` 109, `msq-fix4-approvals-pick` 4.

**The second reader's remark.** I would not merge the guards now. There is already one eater; the doors differ only in who arms it. The sentence to write at the head of `gridguard.ts`: "what arrives arms it; arming again replaces the one standing". That holds here: whichever of the window's guard and the note's arms last still eats the Undo, which did not stand there.

**Refused:**
- Arming in `sayOilLeft` or in each Give handler: the next note would have to be told.
- Sparing what stood (`stoodThere`): its listener lives only while a window is up, and nothing that stood survives the window.

## 4. Piece 3

**a.** The app picks the amount once, at the press that opens Grant OIL.
- With a range picked: FO for Whole day, HO for AM or PM, as the drag does (D1394, D335). `BidPicker`: `onPick={() => { if (span) { setOilPick(portion === 'full' ? '1' : '0.5'); setOilOther('') } setOilOpen(true) }}`. This passes `amount` and `rangegrantoil`.
- A Duration change afterwards moves nothing, as in the drag window.
- A range picked or dropped while it is open re-picks the amount (it changes what the press does: this day's own award, or a new grant each day), unless he has chosen or typed one since. The app-picked amount must not count as typed for the discard question (the drag's `oilAt`). This last part is designed, not tried.
- "All" over a filed entry: left as built.

**b.** Yes, by swapping the two lines so `if (!answer.saved) return NOT_SAVED` comes before `if (!left.length) return null`. Tried: the window stays and says so.

## 5. Tests

**Add:**
- `design-table.test.tsx` as it stands.
- `give-twice` and `amount` as they stand.
- A drag-window copy of `passC`'s save-refused test.
- A test that a note raised by Enter eats no later press.

**Change:**
- `oilkeepcredit.test.tsx` line 148 must expect `{ people: { [k]: 'allow' }, kept: { [k]: 1 } }`, worded "credited again: it remembers the refusal it was tapped over". Tonight's expectation is the Ranger fault.
- Its title "dies with the refusal it stands beside" becomes "with the decision".
- `data-schema.md` (`kept`), `ui-contracts.md` line 11945 and the comments in `oilev.ts` (the field) and `oilmode.ts` (toggle, `tidyDay`).

## 6. Still open, not checked

- **`passC`'s one-day double-tap tests flake** on a loaded machine (2 of 4 runs failed). They use the real clock after jsdom's slow redraw, so the "second tap" is made over half a second after the first; measured: Give tap 396–434 ms plus 126 ms. Stamp the times as `give-twice` does.
- **The Approvals page's note gains the same eater.** Its unit tests pass; `e2e/leavewar.spec.ts` was not run (no browser).
- **Not run:** key-repeat on Give, a phone, and the real 1536 layout.
- **`pa` is re-stamped** when a standing decision is flipped. It is outside the key and equivalent while the decision stands, but not byte-equal if the request changed hands without voiding it.
- **Two tabs or another person's change:** not considered.
- **No full run, no build, no type-check.**
