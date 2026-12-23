# Multi-squadron faults, fix design 4: who the input window is for (chat 515, 22 Dec 26)

By a fresh Fable, on paper only (D4340: three blind readers met the fault, two called the shape wrong). Order: `D:/raptor-work/515/orders/redesign3.md`. Where its text and the host's decisions differ, the decisions win.

## The host's decisions
1. **Design (1) is taken as written:** one state, `ppl`; the draft's person derived from it; `weighed`, `first` and `askOil`'s swap go.
2. **Design (2), the List: no new words.** Where the input's people changed behind the open question, nothing is written and the question is put again for the people it is now for, their standing answers ticked. Nobody has found a way to do this by hand.
3. **All four sheets drop** with the window's open question when its record's people change behind it.
4. **Told to him in the closing report:** "Keep mine" really keeps his one man; the picker shows in the schedule's pop-up while several are picked. (Emptying the picker cannot be done by hand: dropped.)
5. **Corrections after the two checks** (Astra and a fresh Opus, each blind: "build it with these corrections"; `D:/raptor-work/515/reads/check4-c1.md`, `check4-c2.md`). They WIN over the text below:
   - **C1. `followPeople(seen, live, mine, dispute, alsoTyped)` returns `{ people, disputed }`,** in this order: his set equals the live one: the live people, no dispute. A dispute already standing: his people stay whole and it stands, whatever else changes behind (an addition is not merged in), save where the record is back to the people his pick was made over: his stay, no dispute. His set equals the one last seen: the live people. Seen, live and his each ONE man: his stays,
     in dispute. Otherwise today's merge; where that leaves nobody: the live people if nothing else is unsaved, else his stay, in dispute (a remark typed for Cinder is never written on Hex's duty unasked). The `several` switch is NOT a condition.
   - **C2. The people his pick was made over are kept only while the dispute stands,** and dropped on every other outcome, on "Keep mine", on "Take theirs", and when he himself picks the live people (which ends the dispute).
   - **C3. The people part and the fields part feed ONE set of disputes and one `setClash`;** the early return for "no field changed" comes after the people part has been settled, saved to `basePpl`/`base`, and redrawn. A second change behind a standing dispute redraws the row.
   - **C4. The row's two names come from the people lists** (`basePpl.current`, `ppl`), several names joined as the existing note joins them, never from `base.current`. The labels of To and Goes to stay.
   - **C5. "Take theirs" sets the "Several people" switch as well as the people** (on for more than one). The schedule's one-person list sets one man AND switches it off.
   - **C6. The four sheets drop only when the SET of people differs,** never for an order; a question that owns its dialog closes it and the step stops there. The bell's question over an ordinary window is not one of those: that window stays.
   - **C7. The List's question put again** is a NEW question: keyed by the input, its people and days, so no earlier choice or ticked day survives and Save is off until he picks. It is put again only if he may still answer (the list's own test for showing the button) and a day is still to ask; otherwise it closes, nothing written. The right is asked again at the write, as now.
   - **C8. The schedule's one-person list** gets the picker's two missing options, so it never shows a man who is not the one saved: the saved holder by name when he is not on offer (archived), "Pick…" when nobody is picked, Save then refused with the existing words. No other archived man is offered. A member's own draft naming nobody stays his (`inputs.test.tsx` 510–522).
   - **C9. The choice box in the schedule's pop-up** ("Changed while this window was open… Keep mine / Take theirs") is NOT in this build: as on the live app a dispute carried there can only be cancelled. It adds a box where he has never seen one, so it is drawn for him first (D1625): [INPUT-CHOICE-POPUP].

---

Nothing was built, written or run. Line numbers are `raptor-port/src/ui/InputWindow.tsx` on `claude/msq-faults-486` unless another file is named.

## The cause, in three sentences
The window keeps "who is this for" in two places, the picker's list `ppl` and the field `draft.person`, and each reader chooses one of them. The only bridge is the picker's `onChange` (1128), which copies the last man left into `draft.person`; nothing copies it back when the list grows again, when the record's people change behind the window (466–471 correct `ppl` only), or when the window stops drawing the picker. So the one-man save (729), the medical checks and the person line of the follow step (477–491) can act on a man the window does not show, while the OIL question (1037) is weighed for the man it does show.

## Is a smaller cure as good? No.
- **yf's smallest fix** (copy the one man left into `draft.person` inside the follow step) cures only the Undo case. It does not cure the coordinator's new case (three men, a false "person — theirs Cinder, yours Saber"), because there two are left and the raw leftover is still compared. It would be a fourth patch round the same split.
- **A derived draft over the two states** (yf's "better fix") cures both of those but still leaves two states. The window can stop being a picker mid-life: an Undo that takes the app to Edit Schedule (comment at 443–449), or a shared record falling to one man behind the schedule's pop-up. At that moment the truth changes holder and the stale copy bites again.
- **Recommended: one state, and the person is derived.** `ppl` becomes the only thing that holds who the window is for, on and off the Inputs page. No copy exists to fall out of step. This is the guard rail D2404 asks for, and it is less code than today: three patches go and one line is added.

## Design (1), function by function

**The one answer** (declare straight after `recPpl`, 335, before the first effect):
- `ppl` stays the one state. The name is kept to keep the diff small. The title's `const who` at 922 already owns the name `who`, so don't reuse it.
- `lead = stayThenJoin(recPpl, ppl)[0] ?? ''`: the first in the order the save writes. Export `stayThenJoin` from `ui/inputedit.tsx` (919); its own comment says it is the one body for the save and the question.
- Rename the draft state to `typed`, and make `const draft = useMemo(() => typed && { ...typed, person: lead }, [typed, lead])`.
  - Every existing `draft.person` read then gets the derived man with no edit, and no reader can reach the raw copy.
  - `useMemo` matters: the key handler's effect at 583 has `draft` in its dependencies.
  - `setDraft({ ...draft, x })` call sites stay as they are. The person they write back is ignored on the next read.
- `ph = ppl.find(isSpecial)`: the placeholder among the people, if any.
- `picker = (win || recPpl.length > 1 || ppl.length > 1) && ctx !== 'up'` (347). The new term means the control drawn can always show the truth. Without it, two picked men over a one-man record off the Inputs page are drawn as a one-man list and one is dropped silently at Save.
- `whoFor()` (1024) becomes `ppl.length || picker ? ppl : [me()]`, filtered as today. The filer fallback for a draft naming nobody stays here and only here.
- `changedFrom(saved, inIt)` = `draftChanges(draft, saved)` without `'person'`, plus `'people'` when `!samePpl(inIt)`. Who is compared as people, never as a field.

**The three patches:**
- `weighed` (363) goes whole. `changedFrom` replaces it at all six comparisons.
- `first` (353) goes. The two things it served read `ph`.
- `askOil`'s swap (1037) goes. It hands `{ ...doorDraft(), person: lead || who[0] }`; the `|| who[0]` is `whoFor`'s filer fallback, not a second copy.

**Every line that reads `draft.person` or `ppl` today, and what it reads after:**

| Line | Today | After |
|---|---|---|
| 303 | `ppl` state | the same, now the only state |
| 348 | `grouped` on `ppl.length` | the same |
| 353 | `first` | gone |
| 358 | `phWhy` overrides person | unchanged |
| 362 | `samePpl` | unchanged |
| 363 | `weighed` | gone |
| 385–387 | swap question: `pplTouched` or `unsavedFields(weighed…)` | `changedFrom(base.current, basePpl.current).length` |
| 411–412 | seed `setPpl(p0)` | unchanged |
| 466–471 | people followed | `followPeople` (below) |
| 477–491 | field loop, includes person | `followed()` no longer lists person |
| 589 | `unsavedNow` | `changedFrom` |
| 595–597 | unsaved count: fields plus people | `changedFrom(...).length` |
| 672 | several, nothing changed | `!changedFrom(saved, inIt).length` |
| 674, 676 | `commitInput(rec, draft, ppl)` | same call (it already ignores the draft's person) |
| 696, 1417 | `progOf([...ppl, draft.person])` | `progOf(ppl)` |
| 717 | one-man "unchanged" | `!changedFrom(draftOf(r), recPpl).length` |
| 729 | `commitInputEdit(r, draft)` | same call; the person is now the one man shown. This is the reported fault's line. |
| 757 | medical save from `draft` | same; derived |
| 791 | `placeholderRefused({…person: first})` | `person: ph ?? draft.person` |
| 796 | `isNew && !ppl.some(…)` | `!ppl.length`, new or saved (below) |
| 799 | `pickProblem(ppl…)` | unchanged |
| 809, 1061 | `whoFor()` to the who-rule and the offers | unchanged |
| 839, 862, 864, 877, 880 | document, upchit and medical-clash sheets read `draft.person` | same text; derived, the man shown |
| 1066 | `unchangedSave` | `!changedFrom(draftOf(r), idsOf(r)).length` |
| 1114 | fixed Person (upchit) | same; derived |
| 1118 | `people={ppl}` | unchanged |
| 1128 | `onChange` copies into the draft | `(p, s) => { setPpl(p); setSeveral(s) }`; the copy is deleted |
| 1132–1134 | select reads and writes `draft.person` | `value={draft.person}`, `onChange={e => setPpl([e.target.value])}`; `PlaceholderGroup current` derived |
| 1221 | "Goes to" hidden on `isSpecial(first)` | `!ph` |
| 1295 | document row's person | same; derived |
| 1505 | question heading from `ppl` | unchanged |

**Left reading the record, on purpose:**
- The title (922–923, 1578, 1630) names the input opened. "New input" for a new one; the saved people for a saved one. Unsaved picks show in the picker. Making it follow the pick would be something new he sees.
- Who may act stays asked of the record as it stands: `mayEditInput(r)`, `protectedInput(r)`, `canAll`, `readOnly`, `foreign` (939), `mineRow` (979), Delete and "Take me out" (901, 915, 1422–1462), and `saveInputEdit`'s own checks.

**The follow step (462–474), new pure function `followPeople(seen, live, mine, several, over)` in `ui/peoplepick-model.ts`:**
1. `mine` is the same set as `seen` (he made no pick; out and back counts as none): take `live`, no dispute.
2. One choice both ways: one-person list (`several` off), `seen`, `live` and `mine` each one man, `mine ≠ live`. Keep his pick. It is in dispute unless `live` is back to what his pick was made over (`over`, kept in `madeOver.current.person` as fields keep theirs).
3. Otherwise merge as today: his list less the men they took off, plus the men they added. If that is empty, take `live` (today's fallback).

In the window:
- On a dispute, add `'person'` to `clash`. The clash box and its words are unchanged ("person — theirs Cinder, yours Ammo").
- "Take theirs" for person becomes `setPpl(basePpl.current)`; "Keep mine" is as today.
- `followed()` = `WIN_FIELDS` without person, plus `to` and `goes`. The clash row looks its label up in the full list.
- `undecided()` still refuses Save while a dispute stands.

**The coordinator's added case is covered**, by the line `followed()` no longer listing person (the field loop at 480–491 never sees the leftover), together with rule 1 above. Hex and Cinder out and back is the same set as last seen, so the window takes the record's people (Cinder, Saber) silently, nothing is in dispute, and Save closes.

**The cases the order names:**
- **New input, "Pick…":** `ppl` is empty, `lead` is `''`, Save is refused with the existing "Pick at least one person". New inputs are never followed.
- **Somebody who may not use the picker** (a member's saved input, `lockOne`; the upchit's fixed person; no Person control off the Inputs page): `ppl` is seeded from the record and only the follow step moves it. He can never have made a pick, so rule 1 always applies and there is never a clash.
- **Several turned back into one:** `lead` is the one left; the one-man save writes him.
- **The record's people changing behind** (Undo, Redo, another tab): rules 1–3. His pick is kept only where his list differs from the last-seen people, and a clash is raised only in rule 2.

## Design (2)
- **The window:** where the follow step finds the record's people changed, it drops any open question, in the same step as the existing note "Changed while this window was open: people — … added, … taken off" (473). **Those existing words fit**, so no new words.
  - A question that shuts its dialog (`oilConf.shut`, the bell's) closes the dialog too, as its Back does.
  - The step runs before the paint, so no press can land on a stale question.
  - One step past the order: I would drop all four sheets there (OIL, upchit, medical clash, document), as `undecided()` already does. The medical ones carry effects worked out for the man named when they opened.
- **The List** (`ui/InputsPage.tsx`, `reviseOil`, 498–520): keep `asked = idsOf(r).map(String)` when the question opens. In `commit`, after `live` is found, write nothing unless the live people are the same set. Compare as a set, because out and back changes the order.
- **No existing words fit the List.** The two nearest:
  - "That input is no longer there — nothing was saved" (same `commit`; also `commitInput` and `saveInputEdit` in `ui/inputedit.tsx`) would be untrue, as the input is there.
  - "Changed while this window was open: people — …" is the window's, and the List has no window.
- **Two ways for the List, the host's call:**
  - Recommended: a refusal note in the app's "Blocked:" look, with a new reason. Draft only: "Blocked: this input's people changed while the question was open. Nothing was saved." It needs the usual word review and his look.
  - No new words: write nothing and put the question again for the people it is now for, headed with them, their standing answers ticked. Safe, but silent.

## Tests to write, red first
1. `zz-scratch-yf/follow.test.tsx`: three cases, red today.
2. `zz-scratch-y1/report.test.tsx`, first test: the remark, Saturday's Yes kept, Undo, Redo, reload.
3. `zz-scratch-y2/people.test.tsx`: "out and back, then Undo the change that made it a group".
4. `zz-scratch-yf/past.test.tsx`, first test (B1).
5. ys's `ys4.test.tsx`, both doors, with y1's "an open List answer must not follow the id to the previous holder".
6. New, red today: Hex's input, Ammo picked in the one-person list, handed to Cinder behind. The picker shows Ammo alone (today Ammo and Cinder) and the clash row shows. "Keep mine" then Save asks OIL as for a new holder and leaves Ammo; "Take theirs" leaves Cinder.
7. New: the same, then the hand-over undone. The clash goes and Ammo is still picked.
8. New, red today: the schedule's pop-up on Hex and Cinder, Saber added, Cinder taken off behind. The picker stays and Save leaves Hex and Saber (today Saber is dropped).
9. New, if cheap in jsdom: two picked on the Inputs page, then the window carried to Edit Schedule by an Undo. The picker stays with both.
10. New: Redo adding a man behind the window, then a remark saved. Both are kept.
11. New: the bell's own question over its dialog, people changed behind. The question and dialog close; nothing is written.
12. Pins, expected green before and after: the off-page Person list changed and saved; a member's window following a hand-over; "Pick…" refused; the 22 Dec out-and-back tests.
13. A unit test of `followPeople`, rule by rule.

## Existing tests whose expectation might change
None are known; I ran nothing. Three places to watch on the first run:
- **The unsaved count after a one-person swap in the Inputs page's window** is 2 today (the person field plus the people) and 1 after. The window asks at one change, so nothing a person sees changes. I found no picker press in `msq-guard-g`, `audit-guards-inputs` or `msq-guard-input-sqn`, and searched no further.
- **Any test that pins test 6's old outcome** (both men in it after a both-ways clash). A search for "person — theirs" in the tests found none.
- **A saved one-man input with the picker emptied.** Today Save closes silently on the stale copy; after, it is refused with "Pick at least one person". I did not check that the picker can reach empty.

## What could go wrong, and how you would see it
- **A reader left on the raw copy:** impossible if the state is renamed. A search for `typed.person` must find only the derivation.
- **The lead for several changes whom `askOil` hands the gate's normalise** (today an arbitrary leftover; after, the record's first man who stays). A per-man refusal could name a different man. Watch `groupeditor.test.tsx` and the OIL window tests.
- **Three behaviours change in rare states, each toward what the window shows.** The host should decide whether he is told:
  - "Keep mine" really keeps his one man.
  - The picker shows in the schedule's pop-up while several are picked. This is the existing picker, as D748 has it for a shared input.
  - The empty-picker refusal.
- **Not covered by (2):** kind, dates or hours changing behind an open question (y1's wider ask). The same drop line could cover them; the order asked for people only.
- **Rule 3's fallback** (he took one man out, they took the other) puts the record's man back with only the passing note. It is harmless at Save, since nothing is written; it is today's rule, left alone.

## What I did not check
- **Ran:** no test, no browser, no helper. Nothing written anywhere.
- **Not read in `InputWindow.tsx`:** 1–195, 520–583, 930–1017, 1140–1218, 1225–1290, and 1298–1646 apart from the clash box and the lines the search showed.
- **Not read in `inputedit.tsx`:** the bodies of `normalizeInputDraft`, `offersFor` and `whoDoorRefusal`; `oilGate` past its head; `commitInput` between 2420–2470 and after 2500.
- **Not read elsewhere:** `PeoplePick.tsx` beyond the `lockOne` lines; the bodies of y1's and y2's tests (titles only); ys4 as a file (its copy in the report only).
- **Rulings:** from the loaded pages only, no full rows opened. The design guide was not opened; this adds no new control, and the only new words are the List's draft.
- **Not verified:** that the D672 flip can be driven in jsdom; what an admin's new input naming nobody does at the save (I kept the person as `''` there so nothing changes).
