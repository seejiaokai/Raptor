# The fixes that failed their read, designed again (chat 515, 22 Dec 26)

By a fresh Opus 5.6 in Fable's seat (D4340, D2380), after four blind readers read the ten fixes of 1805a17665. It sits on `2026-12-22-msq-faults-486-fix-design-2.md` and wins over it where they differ. The host's corrections, once Astra and a fresh Opus have checked it, stand here first and win over the text below.

## The host's corrections

Checked by Astra (reading) and a fresh Opus (who applied it to a copy and ran it), each blind to the other; both: build it with corrections. These win over the text below.

1. **Part 3 is NOT built as designed. The waiting list is taken out and nothing takes its place:** a list that opens by itself replaces the one up, unsaved picks and all, as on `main`. Both checkers showed that "it does not open" leaves its maker untold (a squadron's bell lines may be off, a master admin's other squadrons are by default; a filing from the war has no line), against D781, D783 (5), D660, D804, D818 and D865. What it should do is put to him (question 4 of the card; [OIL-LIST-SECOND]). So: `OILPICKED`, `setOilPicked`, `OILNEXT`, `offerOilList`, `nextOilList` go, with their resets, census lines and tests; no `keeps`; `oilputback.ts`, `board.ts` and `interactions.ts` are not touched.
2. **Of part 3, built:** a pick is cut to its days still open after every draw, for good, the same object returned when nothing drops (no `was` snapshot: no reader found a fault there, the card shows who and when, and Astra showed the snapshot dropping a pick wrongly); the outer effect's dependencies `[shut, o]`; the title from the days of the run off now; the name rule; `listKey` also names the held sign-off's plan.
3. **Part 1:** the window works out who comes first ONCE, `const first = several && picker ? (ppl.find(p => isSpecial(p)) ?? ppl[0] ?? draft.person) : draft.person`, and uses it at the kind check in `save()` and at "Goes to" (about 1205, which still reads the man taken out). `draft.person` itself is not re-pointed. Drop "the same end then gets the same mark": it is not true by every route, and harmless.
4. **Part 2, which days:** the bell's own days while nothing in the window is changed (`unchangedSave()`), so the question is the same whether the window was open or not (`bellsOwn`, correction 15 of design 2); every open day of the draft once anything is changed. A reader's window (`readOnly`) takes nothing up. `OILOWN` keeps its close-on-Back for a window it opened itself, never for one already open.
5. **Part 2, "Only some days…":** a Yes gone stale in this draft must not arrive already ticked (`oilGate` hands `prev` the raw answers, not those that stand). Red test first; if it cannot be made to happen, leave it and say so.
6. **Part 4, the simpler shape:** `mergeOil` returns the record's answers as they are when `oilStands`, else `{ ...old, ...answers }`; no per-day test inside it. One day repeated and one turned: both at the amount shown, a day not asked untouched.
7. **Part 5:** on an input of several, taking a man out and putting him back is no change either (the draft's own person field must not count for a group). `reviseOil` finds its input again by its id when it commits.
8. **The bell line handing the list its exact days (both Astra readers' gap): not built.** D782: the list is every input of that day that needs an answer; the day is shown and pressed for, so nothing unasked is saved, and a duty over both holidays would need answering twice.
9. **For him to be told:** a list over two holidays of different names shows neither name; a bell pressed over a window held by the member view does nothing (its band says why it is held).
10. **Builders:** A: `ui/inputedit.tsx`, `ui/InputWindow.tsx`, `ui/topstate.ts`, `ui/InputsPage.tsx` (parts 1, 4, 5, 2). B: `ui/pops.ts`, `ui/OilDayList.tsx`, `leavewar/sync.ts tellHoliday` (part 3 as corrected). Missing tests of fix 3 (seat, personal mark): B. Not theirs: `state/perms.ts`, `state/changelines.ts`, `doorApprove`.


I read the order, four reports, xf's second look, the rulings' rows and the code. The second looks for x1 and x2 are empty files, and there is none for xs. I ran no test and changed nothing. "By reading" marks claims no test has shown yet.

**Shapes in one line each**
1. A save is told one thing: everyone it leaves.
2. The bell over an open window is a press of that window's own "Answer…".
3. No waiting list. A pick lives only while its question stands.
4. A Yes is a Yes; its stored amount is not refreshed.
5. An input of several closes silently when nothing changed.

Nothing new appears on screen, so nothing needs drawing.

---

## 1. The people a save leaves

**Cause:** `saveInputEdit` runs while the record still holds the old people, and is told only two half-facts (`lead`, `oilUnit`). The filing line still sees ALL AVAIL.

**Shape:** one option replaces both: `peopleAfter?: readonly string[]`, everyone the whole save leaves, in record order. (Not "leaves", which means absence here.)

**`ui/inputedit.tsx`**
- `InputSaveOpts`: drop `oilUnit` and `lead`, add `peopleAfter`.
- `commitInput` (2479–80): drop the `oilUnit` line and pass `{ ...opts, peopleAfter: next }`. `person: leadOf(r)` stays.
- `commitInputEdit`: `const cut = opts && (opts.moved || opts.sched || opts.peopleAfter) ? null : sansCut(draft, r)`. `commitInput` has already cut. By reading, today a SANS offer handed to another man there can be cut by the leaving man's date.
- `saveInputEdit`: near the top, `const after = opts?.peopleAfter, man = after ? after[0] : draft.person`.

**Lines that read the people it leaves**

| Line | Becomes |
|---|---|
| 1458 normalise | `normalizeInputDraft(after ? { ...draft, person: man } : draft, r)` |
| `medPlan` (both calls) | `man` instead of `draft.person` |
| Pricing squadron | Before the batch: `const priceUnit = after ? inputUnitOf({ ...draftImage(r, draft, after), date, endDate, yr: baseYear() }) : null`. At 1624: `priceUnit ?? inputUnitOf(r)` |
| 1702 | `if (r.acc === 'u' && (after ? after.some(p => isSpecial(p)) : isPlaceholderInput(r))) delete r.acc` |
| 1711 | `markMoved(r, after)` |

**`markMoved`:** `markMoved(r, people: readonly string[] = idsOf(r))`, testing `!(people.length <= 1 && isMe(people[0]))`. Its other callers are unchanged. The same end then gets the same mark (D1388): a scheduler's own duty is unmarked, anyone else's is marked.

**Lines that must go on reading the record as it stands**
- `protectedInput(r)`, `mayEditInput(r)`, and the who-may lines 1425, 1438 and 1445. No right widens.
- `held` and `placeOf`, `leaveKey`, `docsOnly`, `handed`/`swapPerson`, `settleStamp`.
- `oilWas` (`commitInput`'s `allGone` handles everyone replaced), `accWas`, `odWas`, `placeWas`.
- `commitInput`'s own placeholder line (2503) stays: it serves a save that changes only the people.

The state in between ("Unavailable, still holding ALL AVAIL") is safe while it is one command, because shape is judged on the finished command. Today's OD case already passes through a forbidden in-between state.

**`ui/InputWindow.tsx` `save()` (783):** `person: ppl.find(p => isSpecial(p)) ?? ppl[0] ?? draft.person`.

**Red tests to reuse**
- xf `input.test` (four kinds; Other's Goes to) and `window.test` "two men left".
- xs `kind.test`, including the Leave War count.
- x1 `lead.test` and `doors.test`; x2 `lead.test` and `many.test`.

**Tests for the road likeliest to break (`markMoved`)**
- Saber takes ALL AVAIL out of [ALL AVAIL, Saber] and makes it CSE: under Unavailable, **unmarked**, like his own duty retyped.
- [ALL AVAIL, Rocky] to CSE: marked.
- ALL AVAIL not first in the list.
- An Other sent to Unavailable while ALL AVAIL is **added** in the same save: stays on the programme.
- ALL AVAIL still in it, to OD: still refused.

**He sees:** the course or Attach stands under Unavailable and the man counts as out (D1372, D1374, D1356). No old expectation changes.

---

## 2. The bell over a window

**Cause:** the hand-off is taken for whichever record is `r` in that paint, using the first input's draft. It is narrowed to days worked out from the saved record, though its answer saves the whole draft. The door says the words before the window decides.

**Is the effect needed?** Yes, a small one. The same record does not re-run the record-change effect, and forcing it would throw away what he typed. A different input needs nothing new: the existing "Discard and open" road carries the hand-off once the effect stops stealing it.

**`ui/InputWindow.tsx`: the effect becomes**
```ts
useEffect(() => {
  if (!OILASK || !r || shown.current !== r) return               // for one paint r is the input asked for, not the one shown
  if (r.iid !== OILASK) { if (!swap) setOilAsk(null); return }   // "Keep editing": let it go
  const bell = !!OILDAYS
  setOilAsk(null)
  if (isNew || !draft || held || oilConf || upConf || medConf || docConf) return
  const g = askOil({ days: 'open' })
  if (g.kind !== 'ask') return
  if (bell) HOOKS.toast(OIL_BELL_SAID)
  setOilConf(g)
})
```
- **When:** only when the input shown is the one asked about. It is always let go, so it can never open later.
- **Over which record:** the draft as it stands.
- **Which days:** every day with no standing answer in that draft, exactly as "Answer…" asks. Hours, dates or a man changed in the window are covered by that one rule.
- **Who says the words:** the window, as the question opens. `OIL_BELL_SAID` is today's sentence, unchanged.

**Record-change effect (405–421):** keep it, with the bell's days, since that draft is untouched. Add `if (days) HOOKS.toast(OIL_BELL_SAID)` where `g.kind === 'ask'`. Only the bell passes days, so filing from the war stays wordless.

**`ui/topstate.ts` `oilTap`:** the callback becomes `() => setOilAsk(iid, false, days)`.

**Red tests to reuse**
- xs `bell-now.test` (3 cases), `bellhours.test`, `more.test` "hours changed", `second.test`.
- xf `input.test` "hours changed, the bell", `second.test` S3 and S4, `window.test` "held by the member view".

**Tests for the road likeliest to break**
- Discard and open: the other input opens with its question, the words said once.
- Keep editing, then that input opened by hand: no question.
- War filing: question, no words.
- Keep green: `msq-oil-bell-same-window`, `msq-guard-input-sqn` F1–F3 (F2 expects the words exactly once), `msq-bell-recheck-after-ask`.

**He sees:** the right input's question. If the draft no longer asks, nothing is said.

**Reading to tell him:** with the window already open, the bell's question covers every unanswered day of that input, not only the bell's days. It never re-asks an answer that stands.

---

## 3. The open OIL list and other holidays

**Decision: (a), no waiting list.**
- A queue (c) stores a second list that can go stale, and every fault from xf 4, 6 and 7 and xs F5(a) comes from that store.
- Taking the fix back (b) loses his picks unsaid.
- The app already does (a) in one case: one command that makes several holidays opens the first list and leaves the rest to the bell (`tellHoliday`).

**What still says so when a list does not open by itself**

| Opener | Still on screen |
|---|---|
| Holiday saved (D783) | Its bell line, written in the same command for every admin of that squadron, its maker included |
| Load, or Switch to this plan (D818, D865) | The note "N inputs need an OIL answer.", the "OIL?" signs, the next sign-off |
| Several filed from the Leave War (D804) | Each man's bell, "OIL?" on the Inputs page, the next sign-off. **Nothing on the Leave War itself** |

Each is the state "Later" already leaves.

**Reading to tell him:** D783 (5), D818, D865 and D804 narrow only while the open list holds an unsaved pick or a held name.

**`ui/pops.ts`**
- Remove `OILPICKED`, `setOilPicked`, `OILNEXT`, `nextOilList` and their two `POPS_RESET` lines.
- Add, **not exported** (it is no window):
```ts
let keeps: (() => boolean) | null = null
export function setOilKeeps(f: (() => boolean) | null) { keeps = f }
export function offerOilList(v): boolean { if (OILLIST && keeps?.()) return false; setOilList(v); return true }
```
- `setOilList` sets `keeps = null` first, otherwise as today.

**Who calls which**
- `offerOilList`: `tellHoliday`, `askFiledOil` (`leavewar/sync.ts` 904) and `oilPutBackWatch`.
- `setOilList`: his own presses, a bell line and a sign-off box. They replace the list, as today.

**`ui/oilputback.ts`:** the returned function takes `opened?: () => void`, called only when `offerOilList` answered true. It still returns the count. `ui/board.ts` 1886–87 and `ui/interactions.ts` 1878–79 become `oilAfter(() => noteOilPlan(…))`, so "bring the keys back to this plan" never ties to the old list. `DraftsModal.tsx` is already right.

**What a pick is:** an answer not yet saved. It is bound to the input, each day, and the people and hours when pressed. It is not bound to the holiday's name, because the question is "does this input earn that day".

**When it dies, for good:**
- its day stops being open on the list, even if the day comes back;
- a saved answer would have fallen: nobody it held is left, or new hours move a Yes's price.

A renamed holiday, or a weekend day still off, keeps it.

**`ui/oilday.ts`**
- `OilPicked` becomes `OilPick | { v; days; was: { people, allday, s, e } }`.
- `pickOn(p, open, r)` also drops any day where `voidedOil({ ...was, oil: { [d]: v === 'y' ? 1 : 0 } }, r)` leaves no answer.
- `saveOilDay` finds the live input and passes it, so Save re-checks everything.
- A bare `'y'`/`'n'` works as today.

**`ui/OilDayList.tsx`**
- **Picks:** `pick` and `all` store `was`. Replace the `[gone]` effect with one run after every draw that cuts each pick to `pickOn(...)` and returns the **same object** when nothing dropped, or it loops.
- **Keeps:** `useEffect(() => { setOilKeeps(() => { const now = oilOpenOn(from, to, unit); return now.length > 0 && ((!!hold && holdStands(hold, from, unit)) || now.some(o => pickOn(picks[o.iid], o.days, inputOf(o.iid)))) }); return () => setOilKeeps(null) })`. `inputOf` is the live `INPUTS` lookup. It must be asked **live**, never remembered from the last draw.
- **Closing:** `close` calls `setOilList(null)`. The outer effect becomes `const shut = refused || over; useEffect(() => { if (shut) { setOilList(null); notify() } }, [shut, o])`.
- **Title:** first to last day of the run that is off now (`nonWorkingFor(unit, d)`), or the opening run if none is.
- **Name:** the one name every weekday holiday of the run shares now (weekend days only if there is no weekday), otherwise none. This replaces `o.fresh || o.name`.
- **Lead:** still from the holiday days as they are now.

Example: Trip is Thu–Fri with Yes pressed. Trip is shortened to Friday, then another holiday lands on Thursday. The Yes stays lit for Friday, the row reads "1 to answer", and the list says "Thu 16 – Fri 17 Jul are now public holidays." Save writes Friday only.

**Red tests to reuse**
- xf `list.test` A, B, D–H, `stuck.test`, `second.test` S1 and S2.
- xs `more.test` (three list tests) and `lists.test`.
- x1 `list.test`; x2 `list.test` and `doors.test`.

**Tests for the road likeliest to break**
- A holiday **moved** with a pick on it: the new list opens (xf H). This fails if `keeps` is remembered.
- "Switch to this plan" by keyboard with picks up: the note counts, the Plans window stays, the old list and its picks stay, and closing that list does not send the keys to the plan button.
- A list holding only a held name is not replaced.
- Two-hour duty made all day behind the list: the Yes goes out, a No stays.
- Its only man replaced: both go out.
- A day answered elsewhere, then undone: unlit.

**Expectations that change (all tests are this branch's, unshipped)**
- `msq-oil-list-announces-now`, "the second's opens when it closes": it used to open Two's list. Now the list closes and Two stands on the bell.
- xf C, x1 "second holiday still opens after a third", x2 "a third declaration" and "queue": assert the bell lines instead.
- `msq-guard-rollcall`: two census lines go. `msq-oil-list-filed-sqn` still counts five openers.

**He sees:** a second list no longer pops up over, or after, one he is working on. The title and name follow the holiday. A Yes on a day taken away needs pressing again.

**Left as today, for him to decide:** pressing a bell line or a sign-off box himself still replaces a picked list without a word. A guard there would be new on screen.

**Not in this redesign:** a bell line whose middle day belongs to a newer line. It is already on the host's card.

---

## 4. The same Yes after the setting moved

**Cause:** `oilStands` compares stored amounts, though an answer is Yes or No.

**Decision:** giving Yes again does **not** refresh the amount. The credit reads only "above zero" (`claimDefault`), and so do the sign-off and the question's ticks; hours give the amount. Only the history's words read the number.

**`ui/inputedit.tsx`**
```ts
const said = (v: any) => (v == null ? null : Number(v) > 0)
mergeOil:  keep r.oil[k] where said(r.oil[k]) === said(answers[k]); write the rest
oilStands: Object.keys(answers).every(k => said(r?.oil?.[k]) === said(answers[k]))
```
A Yes that new hours made stale is dropped by `voidedOil` first, so it is written afresh at the new amount.

**Red tests to reuse:** x2 `again.test`, xf "Yes again is no change", xs `more.test` "Yes given again".

**Tests for the road likeliest to break**
- One day's Yes repeated and another turned: only the turned day changes. Run it as a **member** too, because the commit gate compares stored amounts. By reading it passes, since an unchanged amount counts as kept.
- A first No over an unanswered day is still written.

**Reading:** no ruling says a repeated Yes re-prices; D762 and the design's Yes-or-No rule support this.

---

## 5. "Input updated" when nothing was saved

**Cause:** the grouped branch of `saveNow` closes silently only when no answer rides along.

**Shape:** `if (rec && !removals.length && (!oilDec || oilStands(rec, oilDec)))`, the inner check unchanged.

**Tests:** xf `window.test` and x1 `doors.test` "shared same answer". Add: the same answer plus a typed remark still saves and says so.

---

## The ten fixes
- **Leave exactly as they are:** 1, 2, 3 and 8. For 3, add the missing seat and personal-mark tests (x1 `edge.test`, x2 `checks.test`).
- **Keep the idea, change the shape:** 4, 5, 6 and 9.
- **Take out:** 7's waiting. Its protection of his picks stays.
- Fix 10 is only the claim that nothing else moved.

## Build order and split

| Builder | Files | Order |
|---|---|---|
| A | `ui/inputedit.tsx`, `ui/InputWindow.tsx`, `ui/topstate.ts` | 1 (wrong saved record), 4, 5, 2 |
| B | `ui/pops.ts`, `ui/OilDayList.tsx`, `ui/oilday.ts`, `ui/oilputback.ts`, `leavewar/sync.ts`, `ui/board.ts`, `ui/interactions.ts` | 3 |

They share no file and can run at once. Then join, run the full suite and re-read. `state/perms.ts` and `state/changelines.ts` are untouched. Comments naming the removed parts are corrected in the same change.

## Readers' claims refused
- **A queue or ordered waiting** (x1, x2, xf; xs's in-place replacement): no ruling asks for a later opening, and the store is where the faults come from.
- **x1, that 0.5 becoming 1 is a change:** the answer is still Yes.
- **x1 and x2, that fix 4 is "Fixed":** they tried only an unchanged draft. xs and xf each show it failing.
- **xf and xs, asking the bell's days on an unchanged draft and all days otherwise:** it cures the fault, but as two rules where "Answer…" already has one.
- **x1 and x2, a separate identity for each announcement:** not needed once a pick dies with its day.
- **Not a fault (xs agrees):** a member taking ALL AVAIL out and making it leave in one save is still refused. Two saves work, and allowing it would widen a right.

## Not checked
No test, browser or phone run. xs proved the `shown.current` guard and the all-open-days question on a scratch copy; everything else here is by reading. I did not look for lint complaints about the after-every-draw effects.
