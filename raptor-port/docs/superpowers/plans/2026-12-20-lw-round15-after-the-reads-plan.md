# Round 15, the one fix round after the four blind reads: the rethink and the build plan

> **The host's notes (chat 500, 20 Dec 26): they win over the plan below.** Saved whole from the fresh Fable's hand-back.
> **Checked by the host:** `trial.diff` touches eight files, none under `src/engine/`; the rule moved into `wordsMayGoOn` reads the same as the lines it
> replaces in `setRemarksOn`; on the trial copy the host re-ran `zz-host-a2/routes` 8/8, `zz-host-f/f1-xtrap` 3/3, `dragwords-guard` 4/4 and `dragblocked`
> 46/47 (the miss is N16's `press` case, section 5.3). **Not checked yet, for the host before stage 1's order goes out:** (a) `postingSame` for Post in
> reads the row as drawn (`dated(shown).from`), though its comment says it never does: compare it with what `setPostIn` itself calls unchanged, with a
> future, a past and a taken-back posting; (b) the same Post out pressed again where the posting has come due and not run (a last admin's Delete waiting):
> nothing real may be swallowed (Astra 1's finding 5, its repair 2); (c) the rest of the diff, file by file.
> **THE THREE ARE DONE (chat 503, 20 Dec 26); these change the plan:**
> **(a) holds.** `dated()` lays the saved posting over the row, so Post in is judged from the record, as its comment says. Twelve states pressed through the
> real doors (none, future, past, today, taken back, with a post-out, SANS run and shown or hidden, restored, rejoined): wherever it answers "the same", no
> date, outcome, sign-in, bell line or input changes. (With SANS shown, the saved posting's copy of his Quals details is refreshed; no posting changes.)
> **(b) FAILS as planned, fixed in the trial: stage 1 and 2 take this.** Post out pressed on a posting whose day has come and which has not run yet (the page
> left open past midnight) RUNS it today; the plan's early return swallowed that press. New `sync.ts postingWouldRun(id)`: due now, and not in flight, not
> refused this session, not away from home, not held. `postNow` returns early only where `postingSame(…) && !postingWouldRun(pid)`. A posting held by the last
> admin, one ahead and one that has run still do nothing. The proof: `D:/r500-design/raptor-port/src/zz-host-503/posting.test.tsx` (17 cases; its lasting home is
> beside the posting tests, stage 1, and `dragwords-keeper.test.tsx`, stage 2). With it `routes` 8/8, `dragwords-guard` 4/4, `dragblocked` 46/47 (N16 `press`).
> **(c) read file by file; the design holds.** Put right while building: `postingSame` and `wordsMayGoOn` go ABOVE the doc comments of `setPostOut` and
> `setRemarksOn`, which the trial cut off from their functions; the comments naming `dragwords-rollcall.test.tsx` name `dragwords-keeper.test.tsx`.
> **STAGE 4 TAKES ONE MORE CASE (from chat 488's walk, 20 Dec 26; the host read the code, no test yet).** On the Leave War open a person's window, open the bell, press
> "N inputs need an OIL answer": the OIL list opens over the person's window, and Escape closes the person's window, the OLDER one. `escAbove` as planned does not cover it:
> `ui/FloatWindow.tsx` keeps an Escape listener of its own and is in neither the Escape list nor `topSheet()`. So the rule needs a fourth reason: a floating window opened or
> brought forward AFTER this sheet. The order must be what opened last (D2112, D4258), so section 10's item 6 (the Calendar opened BEFORE the drag window: "the floating window
> first") is wrong as written and is put right by the same test: there the drag window goes first. Red first, both ways round, with the keys in the sheet and in neither; a home
> in `ui/bell-escape.test.tsx` or `ui/escwindows.test.tsx`; both cases into G1-75 at phone and desktop width. Proof of the fault: `D:/raptor-work/488/w/p/p8c.mjs` part 2,
> pictures `p8chost/j1b-after.png`, `j1b-esc1.png`. If `FloatWindow.tsx` or `floatwin.ts` must change, tell chat 488 first. The host reads this design before Astra builds it.
> **HIS FIVE ANSWERS ARE RECORDED (chat 505, 21 Dec 26), all as recommended:** question 1 D4278, the button dimmed, built in stage 2; question 2 D4279; question 3 D4330; question 4 D4331, so
> stage 7 is built; question 5 D4332, a job of its own, filed as [LW-GIVE-ASKS-FIRST]. The next paragraph is how it stood before.
> **His to answer before the stage that needs it** (section 8): question 4 decides stage 7. Questions 2 and 3 are built as recommended, as readings of D4240 and
> D4276, and put to him with pictures. Question 1's grey button needs his look first (D1625). Question 5 is a job of its own.
> **STAGES 1 AND 2 ARE BUILT (chat 505, 21 Dec 26), each read whole by the host.** Section 5.2's "11 presses" are 13 with both posting buttons.
> **STAGE 4'S DESIGN, READ AND CORRECTED BY THE HOST (chat 505; it wins over 3.5 and section 10's item 6).** The sheet also steps aside for a floating window that opened or came forward after it,
> known by a turn number kept in `ui/winorder.ts`; one already up and not pressed since is under the sheet, and so is anything of the Escape list already up as the sheet opened. What the sheet remembers
> is taken once for its life. **The trap:** `ui/FloatWindow.tsx` ignores Escape while the keys are in a box outside every floating window, so with the caret in the sheet's Remarks box the sheet would step
> aside and nothing would close: a box inside a Leave War sheet (`.bidsheet`) must not count as one. After every press exactly one thing has closed, never none. Chat 488 told of both files.
> **STAGE 3 IS BUILT (chat 509, 22 Dec 26, Opus under Model C).** Two things section 3.4 and the trial missed: `ReqWords.tsx` hands back a fresh draft as the Remarks box is left or Enter is pressed, changed or
> not, so the window keeps the draft it has where nothing changed; and opening Grant OIL or a posting form leaves a waiting note standing (table 4.2 says it does not forget; the trial cleared it). Delete tapped once
> puts its question in the note's place, so it forgets: not on table 4.2's lists.
> **STAGE 4 IS BUILT (chat 512, 22 Dec 26, Opus under Model C).** Where it differs from its order: (1) what of the Escape list was already up as a sheet opens is left out, as the order allows: its menus close on a press
> elsewhere or as the keys leave them (`SquadronMenu.tsx`), ALL AVAIL and Changes on a page change (`state/view.ts setPage`). (2) The sheet asks only whether the floating window IN FRONT would take the press, by the very test
> `FloatWindow.tsx` uses (`winorder.ts frontWinTakesEscape`, `keysInPageBox`), so a press never falls between the two; with the keys in a box on the page behind both, the sheet answers, as before. (3) The Tracker's question
> counts only where it is on screen: left up on its page behind another tab, it would have made Escape dead on every Leave War window. (4) The two App-level rows and the window cases share one file, `ui/msq-escape-over-lw.test.tsx`,
> not `msq-sqnlist-escape-over-lw` and `escwindows`. **Not looked at yet:** the order's Tab question (does Tab leave a floating window for the sheet behind it?).
> **STAGE 4'S TAB QUESTION WAS A FAULT, FIXED (chat 514, 22 Dec 26).** A holiday saved from the Events list draws that list again and opens the OIL list over it in one go; the Events list took the OIL list for one
> already there, so Tab threw the keys behind and Escape closed the window behind. The turn is read as the sheet is first drawn now. Chat 512's scratch test could not fail: a person's window does not hold Tab.
> **STAGES 5, 6 AND 7 ARE BUILT (chat 514, 22 Dec 26, Opus under Model C).** Stage 5 as the trial, and one more fault in the same function (chat 507's row 5): 149's ALL AVAIL input told in 142's history. Stage 6: the guard
> test as the trial's; the scratch folders were never on this branch; the lessons wait for the next chat. Stage 7 goes further than 3.7: the words are tried first at EVERY Logout, not only where the question came up, since D4331
> says "any other half-typed work" and the Tracker's chart edits were still lost. So where the Tracker's answer is then Stay, the window has closed with its words saved.
> **`ui/inputedit.tsx` stays untouched;** chat 488 changes it. The trial copy and its diff: `D:/r500-design` (`trial.diff`, `trial-out/`).

Fresh Fable helper, designer and planner. **Model: Fable 5.2 (claude-fable-5-2). Thinking: extra**, as the host set it.
Brief, first line: `# Brief: rethink and plan round 15's one fix round after the four blind reads (chat 500, 20 Dec 26)`.
Brief, last line: `Last line of this brief: the host checks the plan against the files, and a fix that only closes the listed cases is not a rethink.`

Trial copy `D:/r500-design` (commit `cc2d8199e8`, readers' tests `e2333a81`). The trial's whole diff: `D:/r500-design/trial.diff` (950 lines, `raptor-port/src` only, staged in the copy's own git, not committed). Test output, one file each: `D:/r500-design/trial-out/`. Nothing was installed, built or run in a browser; no helper was started. `misses-fable.md` arrived and is read (no new finding; its bell-line route and lessons 1, 19, 29, 32 are folded in below).

---

## 1. Cause

**Is fix round 4's design wrong?** Its core is right and stays: one press, one command, one answer; a do-nothing press taken back whole; the words riding the press; the grey note; the waiting close. It is wrong in one place and was patched wrongly in a second.

1. **It stopped one layer short.** `warPress` gave the *command* one answer. The *keeper of the words* (`SelectSheet.tsx keepWords`) answered nothing, so "were the words saved?" and "did the press do anything?" were each worked out by the caller from a different reading:

| Row | The caller read | Why that reading was false |
|---|---|---|
| 1 | the command's answer (`warPress(...).saved`) | the Inputs save (`ui/inputedit.tsx setLeaveRemarks`) says no by returning `false`, and a command whose body only *returns* false still commits |
| 2 | `placeApproved(...).written > 0` | `written` counts days that already held the bid (`held`) |
| 3 | the posting door's `true` | `setPostOut` / `setPostIn` answer true for the posting already saved |
| 6 | `wordsKeptOn` ("any bid on these days") | the writer `setRemarksOn` passes over a decided bid on days closed to a member |

   Both earlier plans wrote row 1 down and left it (17 Dec plan §7: "the keeper still ignores a leave whose words the Inputs gate refuses"; 20 Dec plan §10, the same). So one root for rows 1, 2, 3 and 6: **the keeper has no answer of its own and no caller is made to read one.**

2. **The waiting close's "forget the first press" had four owners, and the fix round added a fifth.** The 20 Dec plan said the first press is forgotten on a press that runs, on changed words, on leaving the page. A reader then asked for "a Duration tap cancels too", and the build answered with a click listener on the whole window. That listener cannot tell "he did something else" from the app's own Discard card (drawn inside the window: row 5) or a click to copy his words (row 13, and the Fable reader's bell-line route). Row 4 is the same family from the other side: the note tells him to copy words that the posting form hides.

3. **Three separate causes, not this root:** Escape (rows 9, 10: the Leave War's sheet keeps its own list of what may stand over it, and the Tracker's question and the squadron menu were each missing from it); Changes (row 7: a leave whose days the war's line speaks for lost its words' lines too); the till tick (row 8: a tick turned back on is the default, which a bid cannot store, so a neighbour's hidden date won at the approval's join).

**Why three rounds missed each family.**
- *A refused or do-nothing press saves nothing.* Rounds 1 and 2 fixed the words action by action. Rounds 3 and 4 made the command whole. Every test refused the press at the **last save step of the war's own command** (the conflict checker). None refused from **inside** (a second store answering false), none pressed an act that **counts without changing** (bids already there, the same posting), none ran the keeper as **a member on closed days**. Kind of gap: *a helper's "true" or count read as "it worked"*, and *one question answered in two places* (lesson 32).
- *Typed words are never lost without a word.* Each round tested the close alone and the card alone. No test put **the card over a refused close** and closed it by each of its own ways (lesson 19), and nobody wrote the table of **what he may do between the two presses** (lesson 1). The cells nobody wrote are rows 5 and 13.

---

## 2. The right shape (one page)

**Rule 1. The keeper has one answer, and a refused home refuses the press.** New file `leavewar/ui/wordskeeper.ts`. The keeper is private to it. Two commands may run it, and each returns a union the caller must narrow before it can read anything else:

```ts
export type WordsKept = 'none' | 'nowhere' | 'unchanged' | 'saved'
export type Pressed<T> =
  | { went: true; out: T; words: WordsKept }
  | { went: false; why: 'nothing'; out: T }
  | { went: false; why: 'refused'; refusal: Refusal }
export type WordsAlone = { kept: WordsKept } | { kept: 'refused'; refusal: Refusal }
```
A home that says no (the Inputs save) makes the keeper **throw** `CmdRefused`, which rolls the whole press back in both stores; the note the Inputs page said is held as evidence, so the grey note names the damaged week. The words are remembered as saved only on `saved` or `unchanged`, never because the press "went".

**Rule 2. One rule says where his words may go.** `store.ts wordsMayGoOn(personId, date, bid)` is the test lifted out of `setRemarksOn`, and `setRemarksOn` now writes by it. `wordskeeper.ts wordsHomes(cells)` = those bids + the leave approved on the war. The Discard card's count ("kept by the close"), the Undo question's count, the retry sentence after a posting and the keeper all ask it. Nothing else decides.

**Rule 3. "Did the press do anything" comes from the act's own result, and the two results that lied are fixed where they are made.** `placeApproved` returns `placed` (bids this press wrote); the store answers `postingSame(id, kind, date, outcome)`, which is also `setPostOut`'s own `same`.

**Rule 4. The first press of a refused way out lives in the note that told him.** "Tap ✕ again to close without saving it" is true exactly while that note stands. The memory `{way, draft, at}` is a field of the note's own state, set and cleared only by `setBlocked`. Whatever takes the note away (a press that runs, another note, the page leaving, the window going) takes the memory with it. Whatever leaves the note leaves the memory: typing nothing, the Duration, a click in the Remarks box, the Discard card. Edited words are a different `draft` object, so the save is tried again. No listener, no hand-written "forget".

**Rule 5. One question for Escape.** `ui/sheetfocus.ts escAbove(own, e)`: has a listener above already answered this press, is a question standing, or has the app's Escape list something up that is not inside me? The Leave War's sheet asks it in place of its own check for `.askcard`.

**Which next caller would still get it wrong?**

| Shape | The compiler stops | Only a test stops |
|---|---|---|
| Rule 1 | saving words outside a command (keeper not exported); reading `out` before narrowing `went`; a new press without `words` and `order` | a new press that bypasses `pressWithWords` and calls `warPress` itself: `dragwords-guard.test.ts` reads the window's source for it |
| Rule 2 | nothing | a second home rule: the same guard test bans the old inline test and counts `wordsHaveHome` uses |
| Rule 3 | `did` is a required argument | a new store act whose count includes "already there": the roll-call in section 5 presses every button where it can do nothing and counts Undo steps |
| Rule 4 | nothing to forget, so nothing to get wrong; a new control needs no code | one setter, one assignment: guard test |
| Rule 5 | nothing | a new overlay that is neither a question card nor in the Escape list is not seen: named in section 10 |

---

## 3. What changes, file by file

`src/engine/` is not touched. Everything below is in the trial and in `trial.diff`.

### 3.1 `leavewar/state/store.ts`
- **New `wordsMayGoOn`**, directly above `setRemarksOn`; `setRemarksOn`'s loop becomes `if (r.kind !== 'request' || !wordsMayGoOn(personId, date, r)) continue`. Same rule, moved whole:
```ts
export function wordsMayGoOn(personId: string, date: string, r: RequestRec): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  if (canDecide(state.role) || r.state === 'pending') return true
  const k = reqRunKey(r)
  const twin = (d: string) => listAt(personId, d).some(q => q.kind === 'request' && reqRunKey(q as RequestRec) === k)
  let open = dayWritable(date)
  for (let d = addDays(date, -1); open && twin(d); d = addDays(d, -1)) open = dayWritable(d)
  for (let d = addDays(date, 1); open && twin(d); d = addDays(d, 1)) open = dayWritable(d)
  return open
}
```
- **`placeApproved`** returns `placed` beside `written`: `placed = w.written; written = w.written + held.length`. `written` keeps its meaning for the window's sentence.
- **New `postingSame`**, above `setPostOut`, which now computes `same` with it:
```ts
export function postingSame(id: string, kind: 'in' | 'out', date: string, outcome?: PostOutcome): boolean {
  if (kind === 'out') { const rec = state.postOuts[id]; return !!date && !!rec && rec.to === addDays(date, -1) && outcomeOf(rec) === outcome }
  const shown = state.people.find(p => p.id === id)
  return !!shown && dated(shown).from === date
}
```
- **The till tick the press chose** goes to the approval: `AbsenceDoor.approve(items, chose?: { till?: boolean })`; `setBidStates(cells, bid, chose?)` passes it; `placeApproved` passes `words.till` when it is a boolean. `setRemarksOn` keeps clearing a default tick (its comment's reason, "must not split a run", still holds; storing an explicit `true` on the bid was tried on paper and rejected for that reason).

### 3.2 `leavewar/sync.ts doorApprove(items, chose?)`
```ts
const chosen = new Map<WarInput, boolean>()
…
const made = toPeople(row)
const tick = typeof first.rec.till === 'boolean' ? first.rec.till : chose?.till
if (typeof tick === 'boolean') chosen.set(made, tick)
return made
…
// in `same`, replacing `(typeof r.till !== 'boolean' || tillShown(x) === r.till)`:
(!chosen.has(r) || tillShown(x) === chosen.get(r)) &&
```
A bid nobody touched still takes its neighbour's tick.

### 3.3 `leavewar/ui/wordskeeper.ts` (new, 137 lines with its head note)
```ts
export function wordsHomes(cells: readonly Cell[]): { bids: number; leaves: WarInput[] } {
  let bids = 0; const leaves: WarInput[] = []; const seen = new Set<string>()
  for (const c of cells) {
    for (const r of recordsAt(c.personId, c.date)) if (r.kind === 'request' && wordsMayGoOn(c.personId, c.date, r)) bids++
    for (const row of leaveInputsAt(c.personId, c.date)) {
      if (!row.lw || seen.has(String(row.iid))) continue
      seen.add(String(row.iid)); leaves.push(row)
    }
  }
  return { bids, leaves }
}
export const wordsHaveHome = (cells) => { const h = wordsHomes(cells); return h.bids > 0 || h.leaves.length > 0 }
export function wordsDays(cells, daysOf) { return [...new Set([...cells.map(c => c.date), ...wordsHomes(cells).leaves.flatMap(daysOf)])] }

function keep(cells: readonly Cell[], w: TypedWords): WordsKept {          // NOT exported
  if (!typed(w)) return 'none'
  const homes = wordsHomes(cells)
  if (!homes.bids && !homes.leaves.length) return 'nowhere'
  let changed = setRemarksOn([...cells], { ...(w.t ? { remarks: w.t } : {}), ...(w.docs.length ? { docIds: [...w.docs] } : {}), ...(w.till !== undefined ? { till: w.till } : {}) }) > 0
  const pid = cells[0]!.personId
  for (const row of homes.leaves) {
    const was = remarksTyped(row.remarks, row)
    const ids = [...new Set([...rowDocIds(row), ...w.docs])]
    if (!((w.t && w.t !== was) || ids.length !== rowDocIds(row).length || (w.till !== undefined && tillShown(row) !== w.till))) continue
    if (!setLeaveRemarks(row, w.t || was, pid, ids, w.till)) throw new CmdRefused('lw: his words were refused where they go')
    changed = true
  }
  return changed ? 'saved' : 'unchanged'
}

export function pressWithWords<T>(p: { type: WarPressType; cells: readonly Cell[]; words: TypedWords; act: () => T; did: (out: T) => boolean; order: 'words first' | 'act first' }): Pressed<T> {
  let kept: WordsKept = 'none'
  const { out: res, heard, say } = hearing(() => warPress(p.type, () => {
    if (p.order === 'words first') kept = keep(p.cells, p.words)
    const out = p.act()
    if (!p.did(out)) return { out, did: false }
    if (p.order === 'act first') kept = keep(p.cells, p.words)
    return { out, did: true }
  }, r => !r.did))
  if (!res.saved && res.why === 'refused') return { went: false, why: 'refused', refusal: { reason: res.reason, message: res.message, heard } }
  say()
  return res.saved ? { went: true, out: res.out.out, words: kept } : { went: false, why: 'nothing', out: res.out.out }
}

export function saveWordsAlone(cells: readonly Cell[], words: TypedWords): WordsAlone {
  if (!typed(words)) return { kept: 'none' }
  let kept: WordsKept = 'none'
  const { out: res, heard, say } = hearing(() => warPress('lw.reqmeta', () => { kept = keep(cells, words) }))
  if (!res.saved && res.why === 'refused') return { kept: 'refused', refusal: { reason: res.reason, message: res.message, heard } }
  say()
  return { kept }
}
```
`order` keeps today's order exactly: "words first" for Approve / Refuse, CSE / OD / Attach / Other and Give (the act reads the words off the entries, one Undo); "act first" for a leave and Delete (the act makes or removes the entries). `saveWordsAlone` lets its command reach the last save step even where the keeper found nothing to write, as today, so a refusal there is still heard (pinned by `dragblocked` "Delete left nothing to edit").

### 3.4 `leavewar/ui/SelectSheet.tsx`
Removed: `asked`, `wordsKeptOn`, `keepWords`, the `told` ref, the `pressed` click listener, every `told.current = null`, the imports `setRemarksOn`, `inOneWarCommand`, `warPress`, `WarPressed`, `setLeaveRemarks`, `rowDocIds`, `tillShown`.

```ts
type Told = { way: WayOut; draft: ReqDraft; at: number }
const [blocked, setBlockedNote] = useState<{ at: Slot; text: string; held: boolean; exit?: Told } | null>(null)
const waiting = useRef<Told | null>(null)
const setBlocked = (next: { at: Slot; text: string; held: boolean; exit?: Told } | null) => {
  waiting.current = next?.exit ?? null
  setBlockedNote(next)
}
// the held-Enter rule stays, reading waiting.current; the click listener is gone

const press = <T,>(type: WarPressType, act: () => T, did: (out: T) => boolean, order: 'words first' | 'act first') => {
  const c = carried()
  const result = pressWithWords({ type, cells: sel.cells, words: c, act, did, order })
  if (result.went && (result.words === 'saved' || result.words === 'unchanged')) remember(c)
  return result
}
const saveWords = (): WordsAlone => {
  const c = carried()
  const w = saveWordsAlone(sel.cells, c)
  if (w.kept === 'saved' || w.kept === 'unchanged') remember(c)
  return w
}
```
The presses (each then reads `result.went` / `result.refusal` where it read `result.saved` / `result`):
- leave: `press(type, () => writeFill(code), out => out.did, 'act first')`; `writeFill` returns `did: out.placed > 0 || out.approved > 0` under Auto-approve, else `did: counts.written > 0`.
- CSE / OD / Attach / Other: `press('lw.file', () => fileStraight(…), out => out.done > 0, 'words first')`.
- Delete: `press(clearCommandOf(sel.cells, ids), () => clearCells(sel.cells, ids), out => out.written > 0, 'act first')`.
- Approve / Refuse: `const tick = carried().till; press('lw.decide', () => setBidStates(sel.cells, bid, tick === undefined ? undefined : { till: tick }), out => out.decided > 0, 'words first')`.
- Give: `press('lw.award', () => grantOilDays(…), problem => !problem, 'words first')`.
- Move: `const w = saveWords(); if (w.kept === 'refused') return sayBlocked('acts', w.refusal); onClose(); onMove(sel)`.
- Post out (`postNow`): `begin('post'); setDelArmed(false); if (postingSame(pid, 'out', poDate, o)) return;` then as today.
- Post in: `if (postingSame(pid, 'in', piDate)) return;` then `pressWithWords({ type: 'lw.edit', cells: sel.cells, words: { t: '', till: undefined, docs: [] }, act: () => onPostIn(pid, piDate), did: () => true, order: 'act first' })` (a posting carries no words: D350).
- `finishPosting`: `if (w.kept !== 'refused') return onDone(true)`; `canRetry = wordsHaveHome(sel.cells)`.
- `flushWords`: no forget; `if (w.kept === 'refused') HOOKS.toast(…)`.

The close:
```ts
const last = waiting.current
if (last && last.way === way && last.draft === words) {
  if (tapClock.now() - last.at < SECOND_TAP_MS) return false
} else {
  const w = saveWords()
  if (w.kept === 'refused') {
    holdRow(head.current)
    setPoOpen(false); setPiOpen(false); setDelArmed(false)          // row 4: the Remarks row is in sight under the note
    const text = sayBlocked('head', w.refusal, { remark: unsaved(), again: way }, false, { way, draft: words, at: tapClock.now() })
    if (!isLwOnScreen() || way === 'create') HOOKS.toast(text, 'blocked')
    return false
  }
}
onClose(); return true
```
`sayBlocked` gains a last argument `exit?: Told` and stores it in the note. `ReqWordsRows` gets `onChange={setWords}`. The count: `lostWords = nPeople === 1 && !wordsHaveHome(sel.cells) ? words : opened.words`; `lost()` asks `wordsHaveHome` too. The damaged week is found from `wordsDays(sel.cells, inputDates)` so a leave running into a week the drag does not touch is still named (D4273; the Opus reader's note).

### 3.5 `ui/sheetfocus.ts` and `leavewar/ui/Sheet.tsx`
```ts
const ESC_QUESTIONS = '.askcard, .inped-xask, #dlgModal'
export function escAbove(own: HTMLElement | null, e?: KeyboardEvent): boolean {
  if (e?.defaultPrevented) return true
  if (document.querySelector(ESC_QUESTIONS)) return true
  const top = escListTop()
  return !!top && !(own && own.contains(top))
}
```
In the sheet's `esc` listener, `if (document.querySelector('.askcard')) return` becomes `if (escAbove(panelRef.current, e)) return`, and after `e.stopPropagation()` comes `e.preventDefault()` (the app's convention: the Escape list and every other listener leave an answered press alone).

### 3.6 `state/changelines.ts`
`inputLines(c, env, warCmd, wordsOnly = false)`. The remark, till-date and documents lines become three small closures (`remarksLine`, `tillLine`, `docsLine`) called in their old places; with `wordsOnly` the body writes those three and returns (and returns at once where the record came or went). The caller: `inputLines(c, env, war, wi.said.has(c))` in place of `if (!wi.said.has(c)) inputLines(c, env, war)`.

### 3.7 Stage 7 only, on his yes (row 12), **read, not trialled**: `ui/logout.ts signOut`
Before the block that closes the forms he answered Discard for:
```ts
// D4276: the drag window is asked FIRST. If its words are refused it stays and Logout stops here,
// before any other form is closed: nothing of his is thrown away while he stays signed in.
if (asked && warPickedOpen() && !whileLeavingBy('logout', () => closeAsADoor(() => closeWarPicked(fn => flushSync(fn))))) return false
```
(`closeWarPicked` from `state/guard.ts`, `flushSync` from `react-dom`.) The second Logout asks the card again, as ✕ does, then goes.

---

## 4. The tables

**S0** = nothing saved in either store, no Undo step, no bell line, no Changes line; the window stays; his words, till and files are still in the boxes.

### 4.1 Every press (one man picked, words typed; an admin unless the row says)

| Press | Nothing to do | The store's answer refuses the act | The Inputs save refuses his words (damaged week, a leave on those days) | Refused at the last save step | Gone through |
|---|---|---|---|---|---|
| A leave, Auto-approve off | S0. Amber line "Nothing could be written. Those cells are …" | S0, same line (days not his, closed) | where a picked day takes the bid: S0, grey note above the leaves row naming the week. Where none does (every day already held): the amber line of column 1 | S0. Grey note above the leaves row | bids and words one step. Window closes; a part-write keeps it open with "N written. M skipped: …" |
| A leave, Auto-approve on | S0. "N days kept pending — <the door's reason>" (row 2: bids already there, none approved) | S0, same line | S0. Grey note above the leaves row naming the week | S0. Grey note above the leaves row | placed, approved and words one step; days kept pending are named |
| CSE, OD, Attach, Other | S0. The door's line ("… already holds an OD — left as it is") | S0. "… is on a locked week — not filed" | S0. Grey note above the leaves row naming the week | S0. Grey note, same place | filing and words one step |
| Approve | S0. "Nothing to decide — N already approved." | S0. "N not approved: <reason>." | S0. Grey note above Approve · Refuse · Move · Delete naming the week | S0. Grey note, same place | approval and words one step. A tick he turned on is kept against a hidden-date neighbour (row 8) |
| Refuse, send back | S0. "None of those could be decided — …" | S0. "N not changed: <reason>." | S0. Grey note naming the week (see question 2) | S0. Grey note | decision and words one step |
| Delete (second tap) | S0. "Nothing could be deleted. Those cells are …" | S0, same line | S0. Grey note in the question's place, the button reads Delete again | S0. Grey note, same | delete and the words on what remains, one step |
| Give (Grant OIL) | not reachable (a grant always adds) | S0. The amount's own line ("Days come in halves") | S0. Grey note between the reason boxes and the Days row | S0. Grey note, same place | grant and words one step |
| Move | no bids: the button is not drawn | not reachable (Move only saves the words, then hands over) | S0. Grey note above the actions row naming the week; move mode does not start | S0. Grey note, same place | words saved as one step, window closes, move mode starts |
| Post out | the same posting pressed again: nothing saved, nothing said, form stays (row 3; question 1) | the door's sentence ("Posted in on … — the post-out has to be after that day."); nothing saved | posting saved (its own history). Words refused: grey note above Post out, "<Name> was posted out from <date>. Your remark wasn't saved. Tap ✕ to try saving it." | posting refused: S0, grey note above Post out. Words step refused after a posting that went: as the cell to the left | posting one step, words a second step, window closes |
| Post in | as Post out | as Post out, its own sentence | as Post out ("posted in") | as Post out | as Post out |

A member: the same table for his own row. He has no Approve, Refuse, Give, Other, Post out or Post in. Where his words have no home (table 4.2, last column) a press that goes through leaves them in the box if the window stays, and they go with the window if it closes (section 10, item 2).

### 4.2 Every way out (words typed)

| Way out | Words save | Words refused, first press | The same way again, same words, after half a second | Words have no home | With "Discard what you typed?" (two other boxes, or a file with no home) |
|---|---|---|---|---|---|
| ✕ | saved, one step, closes | stays; grey note above the title "… Your remark wasn't saved. Tap ✕ again to close without saving it."; a posting form steps aside so the Remarks row shows (row 4) | closes, nothing saved | one box: goes with the window, nothing said (D3442). Two boxes or a file: the card | the card first. Keep editing: nothing happens, note and first press kept. Discard: then as the columns to the left. Second round: card again, Discard closes (row 5) |
| Escape | as ✕ | as ✕, "Press Escape again to close …" | closes | as ✕ | as ✕, the card hanging from the ✕ |
| Escape with something over the window | — | the thing over it takes this Escape (Discard card, Delete-posting card, the Tracker's question, the squadron menu, any Escape-list menu or window); the window is not asked (rows 9, 10) | — | — | — |
| A tap on a day | saved, the day opens | stays, "Tap the day again to open it …"; the day does not open | closes, the day opens | as ✕ | card from the day tapped, then as ✕ |
| Another period in View; a link or bell line into another period | saved, the period changes | stays, "Choose that period again …" / "Tap it again …"; period unchanged. A click in the window to copy his words no longer forgets the first press (the Fable reader's bell route) | goes | as ✕ | as built |
| Create (the schedule's "Create the period") | saved | stays; note, and a passing note where the page is not the Leave War | goes | as ✕ | as built |
| Open for bidding | saved, the window closes (D4274) | stays, "Tap Open for bidding again …" | goes | as ✕ | as built |
| Logout | saved, signs out | stays signed in, "Press Logout again to leave …" | signs out | as ✕ | card first. Today his other forms are closed before the drag window refuses (row 12). Stage 7, on his yes: the drag window is asked first |
| A new drag, a squadron change, midnight (doors that cannot wait) | saved | one passing grey note, the window goes | — | goes | as built |
| A page change | window kept with its words | — (nothing is saved or asked; the note and the first press are forgotten) | — | — | — |
| Undo or Redo that would close it | as built: the Undo question counts only words not yet on a step | as built | — | not counted twice | as built (`lost`) |

Between the two presses: **forgets** the first press — a press that runs, edited words (typed back too), leaving the page. **Does not** — a click in the Remarks box, selecting or copying, the Duration, Auto-approve, opening Grant OIL or the ⋯ menu, the Discard card by any of its answers, a held key. A different way out shows its own note first (row 14, his to decide, as built).

A member: the same, with one difference by rule. His decided bid on days now closed to him is **not a home** (`wordsMayGoOn`). So over only such a bid, one typed box goes with the window unsaid as on empty days, and two boxes or a file raise the card (row 6). Over a pending bid, or a leave approved on the war, his words save as an admin's do.

---

## 5. Tests

### 5.1 The readers' failing tests, each to a lasting home, red first

| Row | Scratch test (in the trial copy) | Lasting home | Trial result |
|---|---|---|---|
| 1 | `zz-host-500/a.test.tsx` 1; `zz-host-a1/locked` "blocked Input words on cancel / oil"; `sequence` ×2; `zz-host-a2/routes` "Inputs refuses a protected leave on close", "Inputs refusal at Move" | new `leavewar/ui/dragwords-keeper.test.tsx` | all pass |
| 2 | `zz-host-a1/pending` 1; `locked` 3; `routes` "held pending LL + refused Auto-approve" | `dragwords-keeper.test.tsx`; `placed` in `leavewar/state/placeapproved.test.ts` | pass |
| 3 | `zz-host-a1/press` "repeat unchanged Post in / out"; `routes` "same Post in / out twice" | `dragwords-keeper.test.tsx`; `postingSame` beside the posting tests in `leavewar/state/` | pass |
| 4 | `zz-host-a1/copy` 1–2; `routes` "can copy after Post in / out and a refused cross" | `leavewar/ui/dragblocked.test.tsx`, after "✕ retries after a saved posting" | pass |
| 5 | `zz-host-499/finds` HOST find 1 ×3; `zz-host-f/f1-xtrap` ×3; `routes` "second cross after Discard" | `ui/msq-guard-discard-lw-grid.test.tsx` (the N17 / N19 table, as G1-54 names) | pass |
| 6 | `zz-host-500/c`; `zz-host-f/f2-member`; `zz-host-a2/app` "Closed refused request cannot take either change" | `ui/msq-guard-discard-lw.test.tsx` (app level) and `dragwords-keeper.test.tsx` (the rule) | `c` and `app` pass; `f2-member` see 5.3 |
| 7 | `zz-host-a1/history` | `leavewar/changelines-lw.test.ts` | pass |
| 8 | `zz-host-a1/copy` 3 | `leavewar/ui/dragwords.test.tsx`, beside "the till put back…" | pass |
| 9 | `zz-host-a2/layers` | `ui/bell-escape.test.tsx` | pass |
| 10 | `zz-host-a2/app` "Escape only the squadron menu" | new `ui/msq-sqnlist-escape-over-lw.test.tsx`, twin of `…-over-input` | pass |
| 13 | `zz-host-f/f3-probes` P7 | `dragblocked.test.tsx`, beside N16 | closes on the second press; see 5.3 |

### 5.2 Guards for the next caller
1. `leavewar/ui/dragwords-guard.test.ts` (written and run in the trial, 4 of 4): the window's source holds no `warPress(`, `setRemarksOn(`, `setLeaveRemarks(`, `inOneWarCommand(`, `setRequestWords(`; the keeper is not exported and throws on a refused home; no inline home rule; no click listener; one `setBlockedNote(`, one `waiting.current =`.
2. **The roll-call of presses** in `dragwords-keeper.test.tsx`, one table: each of the 11 presses × {nothing to do, the Inputs save refuses, last step refuses} → 0 Undo steps, both stores unchanged after a reload, the words still in the box, the note in its slot. A new press is a new row; a press missing from the table fails a count of the window's `press(` and `pressWithWords(` calls.
3. **The table of "between the two presses"** in `dragblocked.test.tsx`, replacing N16's list: each thing from 4.2's "forgets / does not" line, then ✕, asserting saved-and-closed or closed-unsaved.
4. **The card over a refused close, closed each of its ways** (lesson 19): Discard, Keep editing, Escape, a press off the card; then ✕ again.
5. `escAbove` unit test in `ui/`: each of its three reasons alone, and "inside own" does not count.
6. The keeper's five answers, one test each, through `saveWordsAlone` (none, nowhere, unchanged, saved, refused).

### 5.3 Tests that turn over, and what allows each
| Test | Today pins | Becomes | Allowed by |
|---|---|---|---|
| `dragblocked.test.tsx` N16, the `press` case (a Duration tap between two ✕) | the next ✕ tries the save again | the next ✕ closes without saving, as the note on screen says | D4276 ("close without saving them on a second press", "He can copy his words before leaving"); D4271 as N14 pins it (the Duration keeps the note). The agent's reading: put to him as question 3 |
| `zz-host-f/f2-member` (scratch) | first asserts `up: false`, today's fault | asserts the card stands and the window is up | D3349, D3613 |
| `zz-host-f/f3-probes` P7 (scratch) | presses ✕ a third time | stops at the second: the window is gone | D4276 |
| `zz-host-a1/locked` 3 and `press` 1–2 (scratch): the two that pin a step | after the press they Undo and Redo; with 0 steps that Undo takes back the fixture's own seed | assert 0 steps and stop; no Undo, no Redo | D4240 (nothing saved, so no step) |

N16's `edit` and `edit back` cases stay as they are (the trial's first cut compared the words' text and turned `edit back` over; comparing the draft itself keeps it). No other project test changed: the mock posting doors in `dragpress`, `dragwords` and `selectsheet` keep working because the window asks the store before the door, never the door's answer.

### 5.4 What the trial ran (one file a command, at most two at once), final state of the trial unless marked
Readers' scratch: `zz-host-a1` locked 3/3, pending 1/2 (the miss is row 11), press 2/3 (the miss is the old Delete-beside-an-Inputs-leave question), copy 3/3, history 1/1, sequence 3/3 · `zz-host-a2` routes 8/8, app 2/2, layers 1/1 · `zz-host-500` a 12/12, c 1/1 · `zz-host-f` f1-xtrap 3/3, f2-member 0/1 (5.3), f3-probes 1/3 (P7: 5.3; P8 is row 14), f4-bell 2/2 · `zz-host-499` finds 25/26 (the miss is HOST find 3, question 5).
Neighbours: `dragblocked` 46/47 (N16 `press`, 5.3) · `dragpress` 105/105 · `dragwords` 49/49 · `selectsheet` 25/25 · `dragremarks` 5/5 · `draggrantoil` 5/5 · `g1-sheet-count` 8/8, `-a` 19/19, `-b` 25/25 · `placeapproved` 3/3 · `state/changelines` 23/23 · `changelines-lw` 41/41 · `msq-guard-logout` 34/34 · `msq-guard-discard-lw-grid` 22/22 · `msq-guard-discard-lw` 62/62 · `bell-escape` 48/48 · `msq-sqnlist-escape-over-input` 4/4 · `deleteposting-restore` 26/26 · `sheet-keyboard` 8/8 · `sheet-order` 3/3 · `docviewer-sheet` 9/9 · `msq-warfix-held-window-words` 5/5 · `m4group` 15/15 · `blockedwords` 13/13 · `leavewar/ui/sheetfocus` 5/5 · `tilltick` 19/19 · `onerecord-write` 18/18 · `dragwords-guard` (new) 4/4 · `msq-guard-discard-warswitch` 134/134.
App type check `npx tsc --noEmit -p tsconfig.app.json`: no error outside the readers' own scratch files.
Every file above was run, or run again, after the trial's last edit. 45 files, 858 tests run, 851 passed; the 7 that did not are named above (row 11, the old Delete question, HOST find 3, row 14's P8, and the three of 5.3: N16 `press`, `f2-member`, P7).

**Only read, not run:** stage 7 (Logout); `zz-host-f` f1b-cause and f2b-member-control; `escAbove` with the Input window's own card or a floating Calendar; a posting form open with unsaved picks at a refused ✕; midnight closing a member's days under an open window; anything in a browser, on a phone or at 125%; the full suite and the build.

---

## 6. Build order (Astra builds; each stage red first, then green, its own files only)

| Stage | What | Files allowed | Host reviews? |
|---|---|---|---|
| 1 | The store's answers: `wordsMayGoOn` (and `setRemarksOn` by it), `placed`, `postingSame` (and `setPostOut` by it), `approve(items, chose)`, `setBidStates(…, chose)`, `doorApprove`'s `chosen` | `leavewar/state/store.ts`, `leavewar/sync.ts`, `leavewar/state/placeapproved.test.ts`, one posting test file, `leavewar/ui/dragwords.test.tsx` (row 8) | **Yes.** It moves a permission rule (what a member may write) and changes the approval door's join; stages 2 and 3 stand on it |
| 2 | The keeper and every press: `wordskeeper.ts`, the window's presses, the count, the week's days (rows 1, 2, 3, 6) | `leavewar/ui/wordskeeper.ts` (new), `leavewar/ui/SelectSheet.tsx`, `leavewar/ui/dragwords-keeper.test.tsx` (new), `ui/msq-guard-discard-lw.test.tsx` | **Yes.** Saved data on every press, and the shape the later windows will copy |
| 3 | The waiting close: the note owns the first press, the posting form steps aside (rows 4, 5, 13) | `leavewar/ui/SelectSheet.tsx`, `leavewar/ui/dragblocked.test.tsx`, `ui/msq-guard-discard-lw-grid.test.tsx` | No. One window, held whole by the tables of 5.2 (3) and (4); N16's turn-over is named in the stage report |
| 4 | Escape: `escAbove`, the sheet's listener (rows 9, 10) | `ui/sheetfocus.ts`, `leavewar/ui/Sheet.tsx`, `ui/bell-escape.test.tsx`, `ui/msq-sqnlist-escape-over-lw.test.tsx` (new), one `escAbove` test | **Yes.** `Sheet.tsx` is every Leave War window's chassis: a mistake breaks Escape on all of them |
| 5 | Changes: the words' lines beside an approval (row 7) | `state/changelines.ts`, `leavewar/changelines-lw.test.ts` | No. One function, 64 tests around it |
| 6 | The guards, the scratch folders `src/zz-host-*` removed, the records (`file-map.md` for the two new files, the walk brief's rows, the lessons) | `leavewar/ui/dragwords-guard.test.ts`, docs | No |
| 7 | **Only on his yes (question 4):** Logout asks the drag window first (row 12) | `ui/logout.ts`, `ui/msq-guard-logout.test.tsx` | **Yes.** Sign-out |

Stages 1 and 2 must go in this order; 3, 4 and 5 are independent of each other and may follow in any order. Question 1 (the same posting pressed again) and question 5 add nothing to these stages until he answers.

---

## 7. What is NOT changed
- One press, one command, one answer; `warPress`, `gestureAnswer`, `hearing`, `blockedWords` and every sentence and slot of the grey note: byte for byte.
- Words riding the press and their order inside it; a posting's own history and its separate words step (D350).
- D4242's freed approvals and its refusals after a delete has run; the Move's carried days; the join with `main`.
- The half second, and "another way out shows its own note first" (row 14, N17).
- Row 11 (a file stored at the pick: [DOC-ONE-BUTTON]'s). The day's list (D4243). The one-day window, the closed-day window, the other posting doors, Approvals ([LW-DRAG-WINDOW-LEFTOVERS] 4, 5, 6, 8). They can take `wordskeeper.ts` as it stands: it knows nothing of the drag window.
- `ReqWords.tsx` and `DayList.tsx`, which read `setLeaveRemarks`' answer already. `ui/inputedit.tsx`: untouched (the keeper throws on its `false`).
- `setRemarksOn` still clears a default till tick; a bid still cannot store "on by choice".
- `InputWindow.tsx`, `FloatWindow.tsx`, `boardescape.ts` keep their own Escape checks.
- Nothing new on screen: no box, message, mark, button or word. The one visible difference of manner is in question 1.

---

## 8. Questions for him (plain words; each with one example and a recommendation)

**1. The same posting pressed again.** *Saber (admin) drags Ranger's 20–21 Jul, types a remark, opens Post out. Ranger is already posted out from 20 Jul to Overseas Sqn, and the form shows exactly that. Saber presses Post out.* Today the window closes and the remark is saved by a press that changed nothing. After this round nothing is saved and the window stays, but nothing tells him why. A: the Post out button is grey while the form shows the posting already saved (the app's own rule for a button that could change nothing; no words). B: one amber line under the form (new words, drawn first). C: leave it silent. **Recommend A.** It needs his look before it is built (D1625).

**2. A damaged week, words typed over an approved leave, and a press.** *The week of 20 Jul will not read. Ranger has approved leave on Mon 20 and a bid on Tue 21. Saber drags both, types "Private" and presses Refuse.* Today Tuesday's bid is refused, "Private" goes on Tuesday only, and a passing note says nothing was saved. A: the whole press is refused, the grey note says the week of 20 Jul could not be read, his words stay; he clears the box, or drags Tuesday alone, to refuse the bid. B: the bid is refused and a new sentence says the remark was not saved on Monday's leave. **Recommend A**, which the plan builds: it is the rule he already gave (a refused press saves nothing) and needs no new words.

**3. After "Tap ✕ again to close without saving it", a tap on the Duration, then ✕.** *Saber taps ✕, is told his remark was not saved, taps AM by habit, then taps ✕.* A: the window closes without saving, as the note still on screen says. B: the save is tried once more (today). **Recommend A.** B is what made a click in the Remarks box, to copy the words he was told to copy, cost a third press. Editing the words still gets a fresh save.

**4. Logout stopped by a refused remark (the walk's question 6).** *Saber has a half-typed Help note and a remark in the drag window that the app refuses. He presses Logout and answers Discard.* Today the Help note is thrown away and he is still signed in. A: the drag window is asked first, so nothing else is closed unless Logout really goes. **Recommend A** (stage 7).

**5. A press that finishes the window while something typed has nowhere to go (the walk's question 1).** *Saber types a remark over two empty days and a reason for Grant OIL in the same window, then presses Move on other days; or he types a remark, posts Ranger out as Delete due today, and the posting removes the bids the remark would have gone on.* Today the window closes and what he typed goes unsaid. A: ask "Discard what you typed?" before such a press, the card the app already has. **Recommend A**, as a job of its own; this plan only makes the case visible to the window (`words: 'nowhere'`).

Already on the host's list and unchanged by this plan: row 14 (✕ then Escape in turn), D4115 (should words go onto a refused bid at all: the answer now changes one function, `wordsMayGoOn`), the damaged-week note dropping "Report it" on a way out and naming no week when two are damaged, whether a second tap on a different day counts.

---

## 9. The walk (`raptor-port/docs/superpowers/briefs/2026-12-20-lw-round15-the-walk.md`)

**Correct**
- **G1-54:** no longer a known fault. EXPECTED: the second round closes; count the save attempts: exactly 1. Add (h): between the rounds answer the card each other way (Keep editing, Escape, a press off it), then ✕ and Discard.
- **G1-56:** what cancels is now a press that runs, edited words (put back too), leaving the page. Till, add or remove a file: an edit, a fresh save. **Duration, Auto-approve, opening Grant OIL, the viewer opened and closed, a click or a selection in the Remarks box: do not cancel; the next ✕ closes unsaved.** RECORD line "words put back" becomes EXPECTED: a fresh save.
- **G1-61:** add: with the bell list open and a line waiting, click into the window to copy the words; reopen the bell, tap the line: it goes on that tap.
- **G1-63(e):** stays a known fault unless stage 7 is built; then EXPECTED: the Help note is still there after the refused Logout.
- **G1-67:** add Auto-approve over days that already hold the bid with none approvable, and the same posting pressed again (both: nothing saved, no step).
- **G1-35, G1-36, G1-53 and host item 1:** reachable now through the real Inputs save; use a damaged week, not the bridge.

**Add** (drag window, S and R as marked)
- **G1-70 · S · the damaged week, words over an approved leave.** Every press of table 4.1's fourth column and ✕, Escape, a day tap, Move. EXPECTED: S0 each time, the note names "the week of 20 Jul", the leave's remark unchanged after a reload; the second ✕ closes unsaved. Also a leave that runs from a good week into the damaged one, dragged on its good day only.
- **G1-71 · S · after a posting that went through, words refused.** Post out and Post in. "Tap ✕ to try saving it", ✕: the posting form steps aside, the Remarks box shows the words, select and copy them, ✕ closes. Post out pressed again in between: nothing posted twice.
- **G1-72 · R · a member over his refused bid on closed days.** One box: goes unsaid. Two boxes, and a file: the card. Then the same after midnight closes the days under an open window (lesson 29).
- **G1-73 · S · Changes after an approval that extends an edited leave.** Three lines for remark, till date, documents beside "approved on the Leave War"; Undo, Redo, reload.
- **G1-74 · S · the till tick turned back on beside a hidden-date neighbour.** Before, after and between two leaves; the day's window and the Inputs page show the date.
- **G1-75 · S · Escape, one thing at a time, over the drag window.** The Tracker's question over the open bell; the squadron menu; the ☰ menu's squadron list on a phone; the Delete-posting card; a floating Calendar opened before the drag (RECORD which goes first).

**Kinds of gap for the lessons (bug-check-order §7.11)**
1. *An answer nobody is made to read.* A save that says no by returning false, inside a step that then goes through. Walk and test every "save inside a save" with the inner one refusing.
2. *A count that includes what was already there* read as "something happened".
3. *The app's own question card over a waiting state*, closed by each of its answers (extends lesson 19).
4. *A rule kept by listening for clicks.* It cannot tell the app's own controls, or a click that changes nothing, from the user doing something else.
5. *"Copy it before closing" where the thing to copy is not on screen.*
6. *A listener with its own list of what stands over it* instead of the shared order.
7. *A plan's own "not changed, no reader reported it" line* is a list of the next round's faults: read the earlier plans' sections 7 and 10 when sizing.

---

## 10. Found, not fixed (for the host to file)
1. **The same posting pressed again says nothing** (question 1). The data fault is closed; what he sees is not.
2. **Words with no home when a press finishes the window** (question 5): Grant OIL or Move over days with no entry of his, and a Delete posting due today that removes the bids. The window now gets `words: 'nowhere'` and does nothing with it.
3. **Row 12, Logout** (question 4, stage 7).
4. **The other approval doors still lose a tick turned back on** beside a hidden-date neighbour (the one-day window, the list, Approvals): they save the tick on the bid before the approval, and a bid cannot store "on by choice". The fix for all of them is the bid remembering the choice without splitting a run; a job of its own.
5. **An Inputs refusal other than the damaged week** (the leave gone underneath, not his to change) refuses the press correctly but the grey note says "the last check failed for an unknown reason". Not reachable in one synchronous press as far as I can read; a sentence if it ever is.
6. **Escape with a floating window opened before the drag window** (the Calendar left open across pages): one Escape now closes one thing, the floating window first. Before this plan one Escape closed both. Whether the drag window should go first is his taste; walked in G1-75.
7. **A new kind of overlay that is neither a question card nor in the Escape list** is invisible to `escAbove`. `InputWindow.tsx`, `FloatWindow.tsx` and `boardescape.ts` still carry their own copies of the question; moving them onto `escAbove` is the tidy-up that would make it the only one.
8. **`saveWordsAlone` commits an empty command** where the keeper finds nothing to write, as `saveWords` did; no step results, but it is one trip to the last save step that could be skipped once "Delete left nothing to edit" is pinned another way.
9. **`unreadableWeekOf` names no week when two damaged weeks touch the days** (the Astra 2 reader's wording point), unchanged.
10. **`zz-host-500/a-out.txt`** in the trial copy was rewritten by running `a.test.tsx`; it is a log, left out of `trial.diff`.
11. Tidiness, unchanged: the held-Enter listener sits on the whole document; `Sheet.tsx`'s own "ignore a held Escape" doubles `ui/escape.ts`.
