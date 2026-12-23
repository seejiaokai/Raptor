# Design and build plan: the grey "Blocked:" note, Delete's question, Open for bidding and the waiting close in the Leave War's drag window (chat 489's fresh Fable designer)

Model: Fable 5.2, fresh helper. Thinking level: the one the host set at launch (I cannot read it). I changed no project file and committed nothing. Scratch output only: `D:/raptor-work/489/fable/base-dragpress.txt`, `base-selectsheet.txt`.

Written against `089b3bc471` (branch `claude/msq-guard-489`). Item 8 is designed as answer A, as the coordinator relayed; I did not read his own typed line. It has no ruling number yet, so I cite it below as "answer A".

## The host's notes (chat 489, 20 Dec 26) — they win over the plan below

- "Answer A" is his **D4276**, recorded.
- **Struck: every line about a screen reader** (`sayToReader` in §1 and §2, walk row 15): his D3071 and D3162 allow no such work.
- **The words of §4** are replaced by a fresh Astra's table with the host's decisions: `D:/raptor-work/489/report-words.md`, `words-host.md`. Above all, never "Press Post out again" after a posting that went through: it would post him a second time.
- **Steps 1 to 4 are built** (`d85df2de78`); steps 5 and 6, then 7 and 8, are the next two orders. `shortDate` carries the year: `compactSpan(date, date)` is used. The style rules already stand inside `#page-leavewar`.

## 0. For the host first

1. **No store change is needed.** `warPress` already hands back `reason` and `message`. All the work is in the window, one new words file, one small hook, and (for item 8) five callers of the window's close.
2. **The app's technical messages are never shown.** Words come from three sources only: the refusing route's own passing note (held back and re-said in the window, so it shows once), the reason's kind, and the fallback.
3. **One edit in `leavewar/sync.ts`** (two signatures and one line in `takeBack` / `postOut`, near lines 4372–4420 and 4473). Chat 488's branch changes 274 lines of that file, none in those functions. Tell 488 the exact lines first. The other shared files: `engine/publish.ts` (I touch only the two note constants near line 141, none of `signPeople`, `SIGN_MORE` or the `./roster` import); `ui/msq-guard-rollcall.test.ts` (one new row near line 1545, far from 488's hunks at 7, 56–58, 858, 970). `ui/inputedit.tsx` and `ui/toast.ts` are not edited.
4. **Add no new test file whose name starts `msq-`.** 488 changes the roll-call's count of those files.
5. **The half-second guard on Delete breaks about 30 existing double-taps** in 8 unit files and 1 browser test. They turn over by stepping a small clock (section 5).
6. **The waiting close is limited to his seven ways out plus the sibling period presses.** Squadron doors and a new drag do not wait; they close and say a passing grey note. This keeps the guard rail's doors as built. It is a reading to tell him (section 9).
7. **I recommend a developer-only bridge call** so a browser test and the walk can press the real button and get a real refusal. Without it every row of this build is "not reachable on screen".
8. **Three details go beyond the approved drawings** and need his look in the evidence pictures: the note above the Post out / Post in button; "Delete" back to one word at the two-line height; Delete's partial-result line moving above the row with the question.

## 1. The design in one page

**State.** One new piece of state in `SelectSheet.tsx`: `blocked: { at: Slot; text: string; held?: boolean } | null`, where `Slot = 'head' | 'acts' | 'leave' | 'oil' | 'post'`. `sayRefused()` and its sentence are deleted. The amber `note` / `noteAt` / `oilErr` stay for everything that is not a last-step refusal.

**Where it is drawn.**
- `acts`: a row directly above Approve · Refuse · Move · Delete. Delete's question and Delete's result line move to this same place (today below the row).
- `leave`: the first child of the "Which leave" row, where the below-zero ask stands today. Used for a leave, CSE, OD, Attach, Other.
- `oil`: a row between the reason boxes and the Days row.
- `post`: a row directly above the Post out / Post in button (my reading of "directly above the row pressed").
- `head`: a row above the title row, for a refused close (answer A).

**What sets it.** Every press goes through one local `asked()` that runs the press while holding the app's passing notes (the `HOOKS.toast` swap `ui/inputedit.tsx saveBatchX` already uses). Saved or "did nothing": the held notes are said as today. Refused: the held notes are dropped, since the command was rolled back whole, and `sayBlocked(at, refusal)` shows the one grey note.

**What clears it.**
- The start of any press in the window (`begin()`), which also takes back an armed Delete and forgets a told close.
- The Leave War leaving the screen (the existing `subLwScreen` line).
- The window going: a save that goes through, a new drag (the grid re-keys it), an applied Undo or Redo, a period or open-dates change.
- Not typing, and not a Duration tap. The note is about the last press, and removing it while he types would move the box under his caret.
- An Undo of mission roles alone, and a page change that keeps the window, leave it up until the screen-leave line clears it.

**The mapping.** New pure file `leavewar/ui/blockedwords.ts`: `hearing()` and `blockedWords(refusal, facts)`. Section 4 gives each route.

**The pressed button stays still.** The note is always above the pressed row and the window grows upward, so with room nothing below moves, however the text wraps (phone, 125%). At full height (keyboard up, posting form, a short screen) the contents scroll instead. A second hook in `keepbelow.ts`, `useKeepRowStill`, measures the pressed row's foot before the press and scrolls the window's contents by what it moved, as `useKeepBelowStill` does for the Duration row. The note's lines are 16px so the scroll is a whole number of pixels.

**Known limit.** When an older line stands below the pressed row and leaves in the same press, the pressed row drops by that line's height while the window has room. That is today's behaviour for every amber line (D2037). At full height the hook corrects it.

**Delete.**
- First tap: question above the row; record the time.
- A tap while armed within 500 ms does nothing.
- A blocked second tap: the grey note takes the question's place, the button reads "Delete" again, and its box keeps the two-line height until the note goes (an invisible copy of the two-line words holds it), so its box does not change.
- A held Enter never repeats the tap.
- No `disabled`, no timer, no change of focus: a keyboard or screen reader is never trapped. Press again after half a second.

**The reader.** The note is said once through `sayToReader(text)`. No `aria-live` on the element (D3071's pattern).

**The row in view.** `keepCellAboveSheet` runs again when the note or Delete's question makes the window taller: on a phone always; on a desktop only where the window then covers the picked day. It adds the missing scroll room below the grid for a last row (the `cellring.ts` precedent), released when the window goes.

**The waiting close (answer A).** `closeKeeping()` answers `true` (closed) or `false` (stayed). The way out is named by a small context in `state/guard.ts` (`whileLeavingBy`, the `whileClosingForDoor` pattern). The window remembers `{ way, words, time }` of the refusal it told.
- A second press of the same way, with the same words, after 500 ms: closes without the words.
- Forgotten when: the words change (the save is tried again), any press in the window, a save that goes through, the Leave War leaving the screen, the window going.
- Never trapped: every way out closes on its second press at the latest, Logout included.
- Each multi-step way out stops at the first refusal, so one press never counts twice.

## 2. Exact changes per file

### `engine/publish.ts` (near line 141 only)
```ts
/* D4273: the week named where the page is not the week's own (the Leave War); the schedule keeps "this week's" */
export const unreadableWeekWhy=(week?:string)=>`${week?`the saved copy of the week of ${week}`:'this week’s saved copy'} could not be read, so it can’t be edited`;
export const WEEK_REPORT='Report it with “Report a problem” on the Help page.';
export const UNREADABLE_WEEK_NOTE=`Blocked: ${unreadableWeekWhy()}. Nothing was saved. ${WEEK_REPORT}`;
```
`UNREADABLE_WEEK_NOTE` must stay byte for byte (pinned by `engine/lockednote.test.ts`).

### New `leavewar/ui/blockedwords.ts`
```ts
export type Heard = readonly unknown[]                       // one passing note as raised: (words, kind, part?)
export type Refusal = { reason?: string; message?: string; heard: readonly Heard[] }
export function hearing<T>(fn: () => T): { out: T; heard: Heard[]; say: () => void } {
  const say = HOOKS.toast; const heard: Heard[] = []
  HOOKS.toast = (...a: any[]) => { heard.push(a) }
  let ok = false
  try { const out = fn(); ok = true; return { out, heard, say: () => { for (const a of heard) (say as any)(...a) } } }
  finally { HOOKS.toast = say; if (!ok) for (const a of heard) (say as any)(...a) }
}
/** the Monday (ISO) of the unreadable week holding one of these days, else null */
export function unreadableWeekOf(dates: readonly string[]): string | null
export function blockedWords(r: Refusal, f: {
  span: string; several: boolean; week?: string | null
  done?: string        // an earlier separate save of this press that went through, as a sentence
  remark?: 'remark' | 'changes'   // only the window's own words were at stake
  again?: WayOut       // the way out that waits
  next?: string        // overrides the route's next step
}): string
```
- Composition: `Blocked: ${why}. ${done ?? ''} ${remark ? unsaved : nothing} ${again ? AGAIN[again] : next}`, with `nothing = 'Nothing was saved' + (several ? ' for anyone' : '') + '.'`.
- `unreadableWeekOf`: for each key of `[CURWEEK, ...stashKeys()]` with `weekLockReason(k) === 'unreadable'`, turn `weekDatesAbs(k)` into ISO with `labelToISO`; the first week holding a picked date gives its first day. From reading only; pin it with a test on a damaged-week fixture (`state/quarantine-funnel.test.ts` has the set-up).

### New `leavewar/ui/BlockedNote.tsx`
```tsx
export function BlockedNote({ text, testid }: { text: string; testid: string }) {
  const { lead, rest } = blockedParts(text)       // ui/toast.ts
  return <span className="bp-err bp-blocked in-sheet" data-testid={testid}>
    <span className="bk-sign" aria-hidden="true" /><span className="bk-words"><b>{lead}</b>{rest && <span className="bk-rest"> {rest}</span>}</span>
  </span>
}
```

### `leavewar/ui/bidpicker.css`
No new look: `balances.css .bp-err.bp-blocked` with the red sign of `ui/scheduler/28-blocked.css`, put in the flow.
```css
#page-leavewar .bidsheet .bp-err.bp-blocked.in-sheet { position: static; width: 100%; max-width: 100%; box-sizing: border-box; flex: 0 0 100%; line-height: 16px; }
#page-leavewar .bidsheet .bp-err.bp-blocked.in-sheet .bk-rest { color: var(--ink-2); font-weight: 500; }
.bidsheet .dchip.del.held { display: grid; }
.bidsheet .dchip.del.held > * { grid-area: 1 / 1; }
.bidsheet .dchip.del.held .del-ghost { visibility: hidden; }
```
- The `#page-leavewar` prefix is needed: `.bp-err` is nested under it in `balances.css` and its `position: absolute` would otherwise win.
- The drawing's measured boxes are in `D:/raptor-work/485/page/scripts/measurements.json` (27.6px one line on a PC, 43.2 two lines on a phone; 16px lines give 28 and 44).

### `leavewar/ui/SheetActions.tsx` (`DeleteChip`)
- New prop `held?: boolean`. Not armed and held: `<span className="del-ghost" aria-hidden="true"><span className="del-l">Delete —</span> <span className="del-l">sure?</span></span><span>Delete</span>` with class `held`.
- `onKeyDown={e => { if (e.repeat && e.key === 'Enter') e.preventDefault() }}`.
- Shared with the one-day window and the day's list: a held Enter no longer repeats Delete there either. Nothing else changes for them.

### New `leavewar/ui/secondtap.ts`
```ts
export const SECOND_TAP_MS = 500
export const tapClock = { now: (): number => performance.now() }   // the tests step it
```

### `leavewar/ui/keepbelow.ts` (add; `useKeepBelowStill` unchanged)
```ts
/** THE ROW HE PRESSED STAYS PUT when the window is at its full height: hold(row) before the press; after the draw
 *  that follows a change of `change`, the window's contents are scrolled by what the row's foot moved */
export function useKeepRowStill(change: unknown): (row: HTMLElement | null) => void {
  const held = useRef<{ row: HTMLElement; fromFoot: number } | null>(null), seen = useRef(change)
  const dist = (row: HTMLElement) => { const sheet = row.closest<HTMLElement>('.bidsheet'); return sheet ? { sheet, fromFoot: sheet.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom } : null }
  useLayoutEffect(() => {
    const h = held.current; held.current = null
    const changed = seen.current !== change; seen.current = change
    if (!h || !changed || !h.row.isConnected) return
    const m = dist(h.row)
    if (m && Math.abs(h.fromFoot - m.fromFoot) > 0.5) m.sheet.scrollTop += h.fromFoot - m.fromFoot
  })
  return row => { const m = row && dist(row); held.current = row && m ? { row, fromFoot: m.fromFoot } : null }
}
```

### `leavewar/ui/cellinsight.ts`
`keepCellAboveSheet(personId, date, opts?: { room?: boolean; wide?: boolean })`.
- `wide` (a desktop): return unless the cell lies under the window sideways (`c.right > w.left && c.left < w.right`).
- `room`: before `scrollBy`, if `scrollY + dy + innerHeight > documentElement.scrollHeight`, add the missing pixels to `.mx-outer`'s `paddingBottom`, exactly as `cellring.ts` lines 124–129.
- Callers without `opts` behave as today.

### `leavewar/ui/Matrix.tsx` and `leavewar/ui/ReqPanel.tsx`
- The two existing releases of that padding (`Matrix.tsx` near 1843, `ReqPanel.tsx` near 63) add `&& !document.querySelector('[data-testid="select-sheet"]')`.
- `postOutOr(id, from, archive, refused?)` passes `refused` to `postOut`; the drag window's `onPostOut` prop passes its fourth argument through.
- `selFlushRef` needs no change (the flush now says its own passing note).

### `leavewar/sync.ts`
- `takeBack(id, write, keep, retract, saves, refused?: (r: { reason: string; message: string }) => void)`; after `cmdCommit`: `if (r && 'ok' in r && r.ok === false) refused?.({ reason: r.reason, message: r.message })`.
- `postOut(id, from, archive, refused?)` hands it on. Nothing else.

### `leavewar/ui/SelectSheet.tsx`
```ts
const [blocked, setBlocked] = useState<{ at: Slot; text: string; held?: boolean } | null>(null)
const head = useRef<HTMLDivElement>(null)                       // on .bidsheet-hd
const rowOf = (at: Slot) => head.current?.closest('.bidsheet')?.querySelector<HTMLElement>(SLOT_ROW[at]) ?? null
// SLOT_ROW = { head: '.bidsheet-hd', acts: '.bp-acts', leave: '[aria-label="Which leave"]', oil: '.oil-amount', post: '.po-foot' }
const holdRow = useKeepRowStill(blocked ?? note)
const told = useRef<{ way: WayOut; key: string; at: number } | null>(null)
const armedAt = useRef(0)
const begin = (at: Slot, ask = false) => { told.current = null; setBlocked(null); setOilErr(''); if (!ask) setConfirmDel(false); holdRow(rowOf(at)) }
const asked = <T,>(run: () => WarPressed<T>) => {
  const h = hearing(run)
  const refused = !h.out.saved && h.out.why === 'refused'
  if (!refused) h.say()
  return { r: h.out, heard: h.heard }
}
const sayBlocked = (at: Slot, r: Refusal, more: Parameters<typeof blockedWords>[1] extends infer F ? Partial<F> : never = {}) => {
  confirming.current = null
  const held = at === 'acts' && confirmDel
  setConfirmDel(false); setNote(''); setOilErr('')
  const text = blockedWords(r, { span, several: nPeople > 1, week: weekName(), ...more })
  setBlocked({ at, text, held }); sayToReader(text)
  return text
}
```
- `press()` wraps `warPress` in `asked` and returns `{ r, heard }`.
- `fill`, `fileDuty`, `decide`, `giveOil`, `del` start with `begin(slot)`; each `return sayRefused()` becomes `return sayBlocked(slot, { reason, message, heard })`. Slots: `fill` and `fileDuty` → `leave` (the amber `standing` line is untouched, since it is never `note`); `decide`, Move, Delete → `acts`; `giveOil` → `oil`; Post out, Post in → `post`.
- `decide`, `giveOil`, `openOil`, the Move chip and the two posting openers now take back an armed Delete through `begin`. Today `decide` leaves Delete armed with its sentence gone, so one later tap deletes with no question on screen. With the note and the question sharing a place this must not survive.
- `del`: first tap `begin('acts', true)`, `armedAt.current = tapClock.now()`, then as today. While armed: `if (tapClock.now() - armedAt.current < SECOND_TAP_MS) return`. Refused: `sayBlocked('acts', …)`. `<DeleteChip armed={confirmDel} held={!confirmDel && !!blocked?.held} />`.
- `saveWords(): { saved: true } | ({ saved: false } & Refusal)`, through `asked`. It says nothing itself.
- Move chip: `begin('acts'); const w = saveWords(); if (!w.saved) return void sayBlocked('acts', w); onClose(); onMove(sel)`.
- `postNow`: the posting inside `hearing`, with the `refused` callback.
  - Refused at the last step: `sayBlocked('post', …)`.
  - A rule's sentence: amber at the foot as today.
  - Posting done, then `saveWords()` refused: `sayBlocked('post', w, { done: \`${who}’s posting out from ${shortDate(poDate)} went through.\`, remark: …, next: 'Press Post out again to try saving it.' })`. Never "Nothing was saved".
- Post in: the same, with its existing `warPress('lw.edit', …)` inside `asked`.
- The `subLwScreen` line also does `setBlocked(null); told.current = null`.
- The keep-in-view effect:
```ts
useLayoutEffect(() => {
  if (nPeople !== 1) return
  const grew = !!blocked || confirmDel
  if (isPhoneWidth()) keepCellAboveSheet(sel.people[0]!, sel.from, { room: true })
  else if (grew) keepCellAboveSheet(sel.people[0]!, sel.from, { room: true, wide: true })
}, [posting, blocked, confirmDel])
```
  with a clean-up on unmount that clears `.mx-outer`'s padding when neither the day panel nor the Required panel is up (`ReqPanel.tsx`'s own line).
- The close:
```ts
const WAITS: readonly WayOut[] = ['x', 'esc', 'day', 'period', 'create', 'open', 'logout']
const wordsKey = () => JSON.stringify(carried())
const unsaved = () => { const c = carried(); return c.till === undefined && !c.docs.length ? 'remark' : 'changes' }
const closeKeeping = (): boolean => {
  const way = leavingBy(), key = wordsKey(), t = told.current
  if (t && t.way === way && t.key === key) {
    if (tapClock.now() - t.at < SECOND_TAP_MS) return false          // the same press, or a double tap
    told.current = null; onClose(); return true                      // the second press: closes without the words
  }
  const w = saveWords()
  if (w.saved) { onClose(); return true }
  if (!way || !WAITS.includes(way)) {                                // a door that never waits: said, then closed
    HOOKS.toast(blockedWords(w, { span, several: false, week: weekName(), remark: unsaved() }), 'blocked'); onClose(); return true
  }
  holdRow(rowOf('head'))
  told.current = { way, key, at: tapClock.now() }
  const text = sayBlocked('head', w, { remark: unsaved(), again: way })
  if (!isLwOnScreen() || way === 'create') HOOKS.toast(text, 'blocked')   // the window is out of sight: said where he is
  return false
}
if (flushRef) flushRef.current = () => { const w = saveWords(); if (!w.saved) HOOKS.toast(blockedWords(w, { …, remark: unsaved() }), 'blocked') }
useCloseOnCellClick(() => whileLeavingBy('day', closeKeeping))
```
- `<Sheet … onClose={closeKeeping} closeMayStay …>`.
- JSX: `{blocked?.at === 'head' && row}` before `.bidsheet-hd` (outside `!posting`); the `acts` row and the `noteAt === 'sel'` row before `.bp-acts`; `leave` inside "Which leave" before `LeaveButtons`; `oil` before `<OilAmount>`; `post` before each `.po-foot`. Test id `sel-blocked`.

### `state/guard.ts`
```ts
export type WayOut = 'x' | 'esc' | 'day' | 'period' | 'create' | 'open' | 'logout'
let leaving: WayOut | null = null
export const leavingBy = (): WayOut | null => leaving
export function whileLeavingBy<T>(way: WayOut, fn: () => T): T { const was = leaving; leaving = way; try { return fn() } finally { leaving = was } }
export const warPickedOpen = (): boolean => sheetsNow().some(s => s.goesAt === 'restore')
export function closeWarBidsOnSignOut(): boolean { let ok = true; for (const s of sheetsNow()) if (s.closeOnSignOut && s.close() === false) ok = false; return ok }
```
`WarSheet.close` becomes `() => void | false`. `closeWarAll` and `closeWarPicked` need no change: they already answer false when a sheet stays.

### `leavewar/ui/Sheet.tsx`
- Props `onClose: () => void | false` and `closeMayStay?: boolean`; the mark's `close: () => closeRef.current()` now returns the answer.
- `leave(how, …)`: its default close becomes `() => whileLeavingBy(how === 'esc' ? 'esc' : 'x', () => closeRef.current())`.
- Escape handler: `if (e.repeat && closeMayStay) { e.stopPropagation(); return }`.
- The grid's capture listener:
  - Where the count does not ask and `closeMayStay`: `flushSync(() => { stayed = whileLeavingBy('day', () => closeRef.current()) === false })`; if stayed, `e.stopPropagation(); e.preventDefault()` so the day does not open.
  - In the Discard branch the same close, and `if (stayed) return` before `pressAgain`.
  - Without `closeMayStay` nothing changes (the Required panel).

### `leavewar/ui/sheetask.ts`
- `const keepPicked = (way: WayOut = 'period'): boolean => closeAsADoor(() => whileLeavingBy(way, () => closeWarPicked(flushSync)))`.
- `askWarSwitch`, not-asked path: `if (differs && !keepPicked()) return`. After Discard: `whileLeavingBy('period', () => closeAsADoor(() => closeNamedForm('lwsheet')))` then `if (warPickedOpen()) return`; else-branch `if (!keepPicked()) return`. Keep the substrings the roll-call pins: `askDiscardAt(pass, alsoPage ? ['lwsheet'`, `if (!stands(still)) { refused?.(); return }`.
- `askOtherSheets`: `if (!risk.length) return keepPicked('create') ? null : Promise.resolve(false)`; after Discard `return whileLeavingBy('create', () => closeAsADoor(() => closeWarAll(flushSync, own ?? undefined))) && !warPickedOpen()`. Keep `return askDiscard({ forms, at }).then(` and `if (!go || !stands(still)) return false`.
- New, step B5 (the plan's B.3 still fits the code: `warSheetGoesAt`, `closeWarPicked` and the chip at `Chrome.tsx` 516 with `role` in scope are as the plan says):
```ts
export function askPicked(o: DoorAsk & { at: HTMLElement }, go: () => void): void {
  if (!stands(o.still)) return
  const risk = warSheetCounts().filter(c => warSheetGoesAt(c) === 'restore' && sheetCountAsks(c))
  const leave = () => { if (keepPicked('open')) go() }
  if (!risk.length) { leave(); return }
  const forms = /* named as askOtherSheets names them */
  void askDiscard({ forms, at: o.at }).then(ok => { if (ok && stands(o.still)) leave() })
}
```
One difference from the plan's B.3: it takes `still`, and the new `askDiscard` call needs its row in the roll-call's `STILL_ROLL`.

### `leavewar/ui/Chrome.tsx`
`onClick={e => { if (role === 'admin') askPicked({ at: e.currentTarget, still: () => getState().role === 'admin' }, () => setPicking(true)); else setPicking(true) }}`.

### `ui/logout.ts`
- The Discard block runs inside `whileLeavingBy('logout', …)`; right after it: `if (asked && warPickedOpen()) return false`.
- `if (!whileLeavingBy('logout', () => closeWarBidsOnSignOut())) return false`, before anything of the session ends. He stays signed in; the second Logout goes.

### `probe-bridge.ts` (recommended, developer's PC only)
`w.lwRefuseNext = (type: string, n = 1) => setConflictChecker(() => (activeEnvelope()?.type === type && n-- > 0 ? 'refused for a test' : null))`, and `w.lwRefuseOff`. Extend `probe-bridge-offhost.test.ts` to show it is not installed off the developer's PC.

### Documents
`docs/file-map.md` (four new files); `ui-contracts.md` (the drag window's notes); the Leave War page's lines 77–82, which say "Not built", at the records step.

## 3. Every press and every way out, before and after

"Refused" means the last save step refused it. In every refused row the window stays, and the words, till, files and grant choices stay.

| Press | Refused today | Refused after |
|---|---|---|
| A leave (pending or Auto-approve) | amber stand-in sentence above the leave buttons | grey note above the leave buttons; the amber refused-bid line stays above Duration |
| CSE, OD, Attach, Other | the same | the same grey note; CSE and the ⋯ button do not move |
| Approve, Refuse | stand-in at the foot (lifts the button) | grey note above the row |
| Move… | stand-in at the foot; Move not started | grey note above the row; Move not started |
| Delete, first tap | question below the row (lifts it) | question above the row; a tap within half a second ignored |
| Delete, second tap | stand-in below the row, still "Delete — sure?" | grey note in the question's place; plain "Delete"; its box unchanged |
| Grant OIL, Give | stand-in in the amount row's amber line | grey note above Days |
| Post out, its own save refused | amber "That posting date was not taken." at the foot | grey note above the Post out button, with the real reason |
| Post in, its own save refused | stand-in at the foot | grey note above the Post in button |
| Post out or in went through, words refused | stand-in at the foot | grey note above the button: the posting went through, the remark was not saved |

| Way out | Words save refused, today | After (answer A) |
|---|---|---|
| ✕ | closes, words lost, nothing said | stays; note above the title; second ✕ after half a second closes without the words |
| Escape | the same | the same; a held key does not count as the second |
| A tap on a grid day | the day opens, the window closes, words lost | the day does not open; note; a second tap closes and opens the day |
| View box; Approvals "+N pending in…"; clash line; a bell line into another period; the schedule's "Create the period" | period changes, words lost | period unchanged; note (a passing note too when pressed from another page); second press goes |
| New-period Create | period made, words lost | nothing made; note in the window and as a passing note (the window may lie under Create's); second Create goes |
| Open for bidding (admin) | not built | its window does not open; note; second tap opens it |
| Logout | signed out, words lost | still signed in; note (passing if the Leave War is not on screen); second Logout signs out |
| Another squadron, member view, another squadron's bell line, an Undo that changes squadron | goes through, words lost silently | goes through; a passing grey note says the remark was not saved |
| A new drag; a drag on the Events or Required row; a Move started from another window | replaced, words lost silently | replaced; the same passing grey note |
| Applied Undo or Redo; a change he did not press | as built (asked by the second count; dropped) | unchanged |

## 4. The words for each route (drafts; a fresh Astra reads them before the build, D4127)

| Route | How it is known | Words (example: Hex, 10–11 Feb) |
|---|---|---|
| Damaged week (`state/store.ts` about 613) | a held grey note equal to `UNREADABLE_WEEK_NOTE` | Blocked: the saved copy of the week of 9 Feb could not be read, so it can’t be edited. Nothing was saved. Report it with “Report a problem” on the Help page. (Week not found among the picked days: the note as raised.) |
| Any other grey note a route raised (older-version week) | a held note of kind `blocked` | its own words, once, in the window. No new Help words are added: D4273 rules only on the damaged week, and an older-version week needs stored data (D56) |
| A clash or a medical (`leavewar/inputgate.ts refuse`) | reason `refused` and a held amber note equal to the message | Blocked: Hex already has OL on 10 Feb — LL can't overlap it. Nothing was saved. Pick other days. |
| Someone changed it first | reason `conflict` | Blocked: the entries for 10–11 Feb changed. Nothing was saved. Check with the people affected. (Several people: "Nothing was saved for anyone.") |
| Not his to change | reason `unauthorized`, or `invalid` starting `member-writes-own:` | Blocked: that change is not yours to make. Nothing was saved. |
| No reason the app can give | anything else | Blocked: the last check failed for an unknown reason. Nothing was saved. Report it with “Report a problem” on the Help page. |

- **No name is guessed.** The approved "Hex changed 10–11 Feb first… Ask Hex" needs the shared database's checker to hand over who; until then the unnamed form is used.
- **Close, with the way out** (his approved forms for ✕ and Logout; the others are mine):
  - ✕: "…Your remark wasn’t saved. Tap ✕ again to close without saving it."
  - Logout: "…Press Logout again to leave without saving it."
  - Escape: "Press Escape again to close without saving it."
  - Day: "Tap the day again to close without saving it."
  - Period: "Do that again to change period without saving it."
  - Create: "Press Create again to go on without saving it."
  - Open for bidding: "Tap Open for bidding again to go on without saving it."
- Where the till or a file was at stake too: "Your changes here weren’t saved."
- Passing note (a door that does not wait, a new drag): "Blocked: <why>. Your remark wasn’t saved."
- After a posting: "Blocked: <why>. Hex’s posting out from 10 Feb went through. Your remark wasn’t saved. Press Post out again to try saving it."

## 5. Tests

**Red first, new homes** (neither name starts `msq-`):

| # | Home | Test | Fails today because |
|---|---|---|---|
| N1 | `leavewar/ui/blockedwords.test.ts` | each route of section 4 gives its words; a raw message ("stale revision for…", "member-writes-own: …") never appears | the file does not exist |
| N2 | same | `hearing`: held notes are not shown; `say()` replays them in order; a throw replays and restores `HOOKS.toast` | same |
| N3 | same | `unreadableWeekOf` on a damaged-week fixture names its Monday; null outside it | same |
| N4 | `engine/lockednote.test.ts` | `unreadableWeekWhy('9 Feb')`; `UNREADABLE_WEEK_NOTE` unchanged | no such export |
| N5 | new `leavewar/ui/dragblocked.test.tsx` (wired as `dragpress`) | each of the 11 presses refused: `sel-blocked` shows, in its slot (the DOM element just before the row), `sel-note` and `sel-oil-err` absent, the draft kept | no `sel-blocked` |
| N6 | same | a refusal thrown with its own grey or amber note: `HOOKS.toast` not called, the window's note carries the words once | toast called |
| N7 | same | the amber refused-bid line stays beside a blocked FCL; the last press's line is gone | stand-in replaces nothing of the kind |
| N8 | same | Delete: question's row precedes `.bp-acts`; a second tap at 100 ms deletes nothing; at 600 ms it deletes | question after the row; deletes at once |
| N9 | same | blocked Delete: note in the question's place, text "Delete", class `held`; next tap asks again | "Delete — sure?" and stand-in |
| N10 | same | Approve pressed while Delete is armed, staying open: Delete is plain; one tap then asks | stays armed, deletes in one tap |
| N11 | same | Post out refused at its own save: grey note, not "That posting date was not taken." | amber sentence |
| N12 | same | posting went through, words refused: the note has "went through" and no "Nothing was saved" | stand-in |
| N13 | same | a held Enter on Delete (`repeat: true`) does not delete | — |
| N14 | same | the note stays while typing and at a Duration tap; goes at the next press and when the Leave War leaves the screen | — |
| N15 | same | close refused by ✕: window stays, words in the box, note at the head with "Tap ✕ again"; ✕ at 100 ms: stays; at 600 ms: closed, bid unchanged, no step | closes at once |
| N16 | same | words edited after a refused ✕: the next ✕ tries the save again and saves | — |
| N17 | same | Escape; a grid day (the day's window does not open the first time, opens the second) | closes |
| N18 | same | a new drag with the save refused: replaced, one passing grey note | silent |
| N19 | `ui/msq-guard-discard-lw-grid.test.tsx` | T-B11 as planned, plus: the chip with the save refused does not open the window; the second tap does | not built |
| N20 | `probe-bridge-offhost.test.ts` | `lwRefuseNext` is not installed off the developer's PC | not there |
| N21 | `ui/msq-guard-rollcall.test.ts` | a `STILL_ROLL` row for `askPicked`'s `askDiscard` | the scan reports an unlisted call |

**Browser tests** (need the bridge), new `e2e/leavewar-blocked.spec.ts`, phone and desktop: the pressed button's box identical before and after for Approve, FCL, CSE, Give FO, Delete (both taps) and ✕; the same with the window at full height (a short viewport); the picked row above the window after the note; a last-row pick gets scroll room and loses it when the window closes; the drawing check against `D:/raptor-work/485/page/img/fix3/` and `D:/raptor-work/489/close/img/`.

**Existing tests that turn over:**
- `dragpress.test.tsx`:
  - "D4241 final gate refuses %s" ×11: read `sel-blocked` in place of `note` / `oil-err`.
  - "D4241 stand-in only…": replace with a test that the stand-in sentence is not in `SelectSheet.tsx` and the note says the conflict words.
  - "D4240 refused Delete due today…": the note is grey.
  - "D4240 a successful posting (%s) followed by refused words…": `sel-blocked` with "went through".
- `msq-guard-discard-warswitch.test.tsx` and `msq-guard-logout.test.tsx`: the three "final refusal" tests Stage B added pin today's "closed, words lost, press completes". They become: first press waits, second goes without the words.
- Every test that taps the drag window's Delete twice at once steps `tapClock`: `dragpress` (5 places), `dragwords` (2), `selectsheet` (6), `awardclear` (9), `nonmodal` (2), `movestandard` (3), `movestandard-synced` (1), `round3` (1); `e2e/step4-leavewar.spec.ts` lines 276–277 wait for the guard.
- Any test reading `sel-note`'s place after Delete (below the row).
- Name each one changed; weaken no assertion.

## 6. Build order and host reviews

| Step | What | Host review before the next |
|---|---|---|
| 1 | `publish.ts` exports, `blockedwords.ts`, N1–N4; the words to a fresh Astra | No |
| 2 | `BlockedNote`, the style rules, `secondtap.ts`, `probe-bridge` (N20) | No |
| 3 | `SelectSheet`: `blocked`, `begin`, `asked`, `sayBlocked`, every press; `sync.ts` / `Matrix.tsx` posting plumbing; N5–N7, N10–N12, N14; the `dragpress` turn-overs | **Yes.** `sayRefused` gone, a guard's refusal re-worded, the one `sync.ts` edit (tell 488 first) |
| 4 | Delete: place, half second, `held`, the key repeat; N8, N9, N13; the double-tap turn-overs | No |
| 5 | `useKeepRowStill`, `keepCellAboveSheet` with room, the two releases; browser tests | **Yes.** It moves the page; open the pictures beside the drawing |
| 6 | Open for bidding (plan step B5): `askPicked`, `Chrome.tsx`, T-B11, N21 | No |
| 7 | The waiting close: `state/guard.ts`, `Sheet.tsx`, `sheetask.ts`, `logout.ts`, `closeKeeping`; N15–N19; the warswitch and logout turn-overs | **Yes, before and after.** The chassis every Leave War window shares, and Logout |
| 8 | Documents, comments | No |

Then the gates, the four blind reads, the walk.

## 7. What is not changed

- The store, `warPress`, `gestureAnswer`, the commit layer.
- Every early refusal and its amber words: a locked week said at Approve, "kept pending", skipped counts, the below-zero ask and its place.
- D4240's rule and the second count for Undo (Stage B).
- The amber refused-bid line and `useKeepBelowStill`.
- `OilAmount` (shared with the one-day window); the one-day window, the day's list, Approvals, the two posting sheets: they keep their notes and "That posting date was not taken."
- The squadron doors of the guard rail (`closeOpen`, `closeWarAll`): nothing new can make them answer false.
- The Required panel's grid click (no `closeMayStay`).
- `ui/toast.ts`; the schedule's words.
- A placeholder-shape refusal is not given words of its own (the drag window files one man's records only).
- The Refresh card for a right taken away ([UNDO-REFRESH-ANSWERS]).

## 8. Rows to add to the walk

With the bridge the rows are pressable on the local build; on the GitHub preview they stay "not reachable, covered by `dragblocked.test.tsx`". Phone and desktop, with a picture right after each tap.

1. Each of the 11 presses refused: note in its place, the pressed button's box unchanged, words, till and file kept, nothing saved (read the records), the next press works.
2. A long remark and a file: the same at two and three lines of note; at 125% on the PC.
3. A refused FCL over a refused bid: amber line and grey note together.
4. Delete: first tap, a fast second tap (nothing), a slow second tap; blocked; Delete again asks again; several people.
5. Approve (staying open) while Delete is armed: Delete is plain.
6. A blocked press with the window at full height (keyboard up on the phone, a short window on the PC): the button does not move.
7. A pick on the last roster row, phone: the row comes above the window when the note appears; the room goes when the window closes. The same with the Required panel up.
8. Reduced motion: the date heading matches the cells after the scroll (the drawing's hand-back saw January's heading over February once).
9. Post out and Post in: own save refused; posting through and words refused.
10. Each of the seven ways out with the words refused: first press waits, second goes; a double tap does not go; words edited in between are saved.
11. Logout from another page and from the phone's menu; Logout with the Tracker's question; Logout with two other boxes (the card twice).
12. Another squadron and a new drag with the words refused: one passing grey note.
13. Open for bidding as an admin (words saved, the card at two boxes) and as a member (his window stays).
14. The one-day window's and the day's list's Delete with a held Enter: as before.
15. A screen reader hears the note once.

**Lesson kinds to check at sizing:** a refusal only the last save step gives; a note that appears under a finger; two messages for one event; a way out nobody listed; one press that reaches a close twice; a guard measured in time.

## 9. Questions and readings for him

None must be answered before building. I recommend telling him these as readings with the evidence pictures (he may strike any):

1. **Doors and drags that do not wait.** Another squadron, the member view, a bell line of another squadron, a new drag and the row drags close at once and say "Blocked: … Your remark wasn’t saved." I recommend this: his answer named seven ways out; the guard rail's rule is that a door is never refused (D3349); making them wait would turn a fault path in four door implementations into a live one. The other choice is that they wait too.
2. **The other period presses wait** as the View box does (the Approvals link, the clash line, a bell line, the schedule's "Create the period"): one helper, one rule.
3. **The second press of a way out counts only after half a second**, as Delete's does, so a double tap on ✕ cannot throw the remark away unread.
4. **The same way out must be pressed twice.** ✕ then Logout shows Logout's own note first. It costs one press and matches the words he approved.
5. **On a desktop the page scrolls** to keep his days above the window only when the note makes the window cover them (D1290 says "on a phone"; the approved pictures show both).
6. **Answer A narrows D3349's "nothing is refused"** and D4274's "lost quietly" for the case of a refused save. The new ruling's row should say so; the nearest precedent is D2594.

## 10. Found, not fixed (for the host to file)

- The one-day window, the day's list and Approvals still say "this week's" in the passing note if the damaged-week guard is ever reached there (D4273 is built in the drag window only).
- The other posting doors say "That posting date was not taken." for a last-step refusal; the one-day window's close has the same silent loss item 8 fixes here (already noted in the 17 Dec plan's section 7).
- The keeper still ignores an approved leave whose words the Inputs page's own check refuses: the passing note is said, but the window counts the words as saved.
- The one-day and posting windows get no scroll room for a last row (D1290's scroll stops short there today).
- The named "Hex changed… Ask Hex" words wait for the shared database's checker.
- The 20 Dec plan's F1 to F3 still stand.

## 11. What I ran and what I only read

**Ran** (one file a process, two at once): `src/leavewar/ui/dragpress.test.tsx` 102 passed; `src/leavewar/ui/selectsheet.test.tsx` 25 passed, both on `089b3bc471`. Shell reads of the 20 full rows, the two plans, chat 485's and 489's records and measurements, and a diff of `origin/claude/msq-faults-486` against the merge base for the shared files.

**Read only, not run:** everything else. No trial build was made, so none of the code above has been compiled or tested: the names, the selector strength of the style rule, `unreadableWeekOf`'s key handling and React's effect order at the grid tap are from reading. I did not trace every caller of `closeOpen`; the design avoids changing what they receive. No browser, no build, no full suite.

**Pictures opened:** `first-phone`, `swap-phone`, `oil-near-desktop` (chat 485) and `first-phone` (chat 489).
