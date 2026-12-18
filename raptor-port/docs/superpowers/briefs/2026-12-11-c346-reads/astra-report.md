Read-only review of the exported copy identified by the brief as `98a2d43b7`. **Four confirmed findings**, reported as they were confirmed. No files changed; no tests or browser walks run. The tests below are complete, unrun proof tests for the host.

**1. [P2] Sign-out cuts short a document warning already on screen**

**Failure:** Attach a document whose save never confirms. After three seconds, its warning appears. Press Sign out immediately. The warning disappears and the page reloads, although almost all its reading time remains. D3459 requires that time before the reload.

**Cause:** [logout.ts](/D:/raptor-work/346/rc/raptor-port/src/ui/logout.ts:36), `logOut`, calls `resetSession(null)` before `reloadOnceRead`. The session reset calls [toast.ts](/D:/raptor-work/346/rc/raptor-port/src/ui/toast.ts:243), `clearToast`, which erases both the warning and its expiry. The new protection therefore covers only warnings raised **after** the reset—an unlisted narrowing of D3459.

**Exact fix:**

1. Give an active document warning an identifiable owner and expiry.
2. At sign-out, capture that warning and its remaining reading time before resetting the session.
3. End the session normally, but preserve this warning for the remaining time while nobody is signed in. Do not preserve unrelated passing notes.
4. Keep clearing it when another person signs in.
5. Let `reloadOnceRead` wait for its remaining expiry, retaining the existing session and outstanding-save checks.

Host file: `raptor-port/src/zz-proof-reader-1.test.ts`

```ts
// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { docAdd, docBoot, docWarning, DOC_PUT_LIMIT_MS }
  from './state/docs'
import { resetSession } from './state/store'
import { watchSaves } from './storage/savewait'
import { logOut, setReloadSeam } from './ui/logout'
import { clearToast, toast, toastLeftMs } from './ui/toast'

let restoreReload: (() => void) | undefined

afterEach(async () => {
  clearToast()
  await docBoot(null)
  watchSaves(null)
  resetSession(null)
  if (restoreReload) setReloadSeam(restoreReload)
  document.getElementById('toastEl')?.remove()
  vi.clearAllTimers()
  vi.useRealTimers()
})

it('D3459: a warning already showing receives its remaining reading time', async () => {
  vi.useFakeTimers()
  resetSession({ user: 'ad', role: 'admin' })
  const reload = vi.fn()
  restoreReload = setReloadSeam(reload)
  watchSaves({ status: 'saved', flush: async () => {} })

  await docBoot({
    load: async () => [],
    put: () => new Promise<void>(() => {}),
  }, () => toast(docWarning([]), 'blocked'))

  docAdd(new File(['scan'], 'scan.jpg', { type: 'image/jpeg' }))
  await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS)
  expect(toastLeftMs()).toBeGreaterThan(0)

  await vi.advanceTimersByTimeAsync(100)
  const remaining = toastLeftMs()
  expect(remaining).toBeGreaterThan(1000)

  expect(await logOut()).toBe(true)
  expect(reload, 'the warning has not been read yet').not.toHaveBeenCalled()
  expect(document.getElementById('toastEl')?.style.opacity).toBe('1')

  await vi.advanceTimersByTimeAsync(remaining - 1)
  expect(reload).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(2)
  expect(reload).toHaveBeenCalledTimes(1)
})
```

**2. [P2] Redo of an already-seen change produces no new indicator**

**Failure:** Another scheduler makes a change. You mark it seen. They undo it; you see and mark that too. They then redo it. On your next read, the change stands again, but the heading shows only “1 change,” without “1 new.” The clock and day-picker indicator also miss it.

This can occur with the writer remaining signed in in one tab while the reader reloads and marks history in another. It does not require restoring an Undo list after sign-out.

**Cause:** [changesmodel.ts](/D:/raptor-work/346/rc/raptor-port/src/ui/changesmodel.ts:446), `netRows`/`netLines`, removes every reversal row before calculating freshness. Redo restores the original row’s eligibility, but that original row is already seen. The new Redo’s freshness is never transferred to the restored change. D170 remains applicable: this is a standing change newly restored, not the cancelled pair exempted by D3462.

**Exact fix:**

1. Keep the existing whole-history active/undone calculation for the total count.
2. Calculate freshness separately. For each original row, derive whether its step was active at the reader’s last known state, processing seen Undo/Redo rows in order.
3. Compare that known state with the step’s actual current state.
4. When an unseen Redo changes known-inactive to active, include the restored change using the Redo’s freshness, actor and time. For known-active to inactive, include the inverse change.
5. Cancel unseen reversal cycles that leave the reader’s known state unchanged. Keep these derived rows out of the stored history and window lists.

Host file: `raptor-port/src/zz-proof-reader-2.test.ts`

```ts
import { beforeEach, expect, it } from 'vitest'
import { ELOG, elogClear, type ELogRow } from './engine/editlog'
import { setCurWeek } from './engine/waves'
import { dayCounts, linesFor, weekNew } from './ui/changesmodel'

const date = '2026-07-14'
let seq = 0

function append(patch: Partial<ELogRow>) {
  const n = ++seq
  const row = {
    seq: n,
    lineId: `reader-proof.${n}`,
    t: 1_000_000 + n * 1000,
    who: 'Hunter',
    pid: 'prowler',
    di: 1,
    date,
    key: '',
    lbl: '',
    from: '',
    to: '',
    ...patch,
  } as ELogRow
  ELOG.rows.push(row)
  ELOG.next = n + 1
}

beforeEach(() => {
  elogClear()
  seq = 0
  setCurWeek('13/07/2026')
})

it('D170: an unseen Redo restores a new change after its original and Undo were seen', () => {
  append({
    step: 'reader-proof.s1',
    key: 'a:1.5.0',
    lbl: 'Programme \u00b7 SODB',
    from: '-',
    to: 'bane',
  })
  append({
    sect: 'day',
    lbl: 'Undo - placing Ranger',
    rv: 'undo',
    steps: ['reader-proof.s1'],
  })

  const isNew = (r: ELogRow) => r.seq > 2
  expect(dayCounts(isNew)[date]).toEqual({ fresh: 0, all: 0 })

  append({
    sect: 'day',
    lbl: 'Redo - placing Ranger',
    rv: 'redo',
    steps: ['reader-proof.s1'],
  })

  expect(linesFor([date], isNew).filter(l => l.fresh)).toHaveLength(1)
  expect(dayCounts(isNew)[date]).toEqual({ fresh: 1, all: 1 })
  expect(weekNew(isNew)).toBe(1)
})
```

**3. [P2] Clearing a sign-off that the reader has seen is hidden from “new to you”**

**Failure:** Hunter signs CUR CK. Saber marks it seen. Hunter later clears that box. Saber returns: the box is empty and the history contains the new clearing line, but the heading, clock and picker show nothing new.

**Cause:** [changesmodel.ts](/D:/raptor-work/346/rc/raptor-port/src/ui/changesmodel.ts:484), the sign-off section of `netRows`, removes every clearing line and restores only a signing line whose box currently shows a name. It applies that rule to both total changes and fresh changes. A reader’s starting point may already contain a signature.

**Exact fix:**

1. Retain the empty-at-start comparison for the total count.
2. For freshness, establish each box’s last known displayed state from its signing, clearing and reversal events.
3. Compare that state with the current box. A seen name followed by an unseen clearing contributes one fresh change.
4. Handle “Sign-offs cleared” per affected box, and retain cancellation when an unseen signing and clearing leave the reader’s known state unchanged.
5. Cover signing, clearing, replacement, Undo and Redo independently; do not implement this by always counting clearing lines.

Host file: `raptor-port/src/zz-proof-reader-3.test.ts`

```ts
// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { DAYS } from './engine/data'
import { ELOG } from './engine/editlog'
import { signShown } from './engine/publish'
import { markSeen } from './state/changes'
import { setPage } from './state/view'
import { useMsqWorld, signInAs, PID } from './test-support/msq-world'
import { chgDayCounts, weekNew } from './ui/changesmodel'
import { writeSign } from './ui/oilsign'

const initialDays = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(initialDays))
})
useMsqWorld()

it('D170: clearing an already-seen signature is new to the reader', () => {
  const day = 4

  signInAs('hunter')
  setPage('editsched')
  writeSign(day, 'cur', PID.hunter)
  expect(signShown(day).cur).toBe(PID.hunter)

  signInAs('saber')
  setPage('editsched')
  expect(markSeen(ELOG.rows)).toBe(true)
  expect(chgDayCounts(day).fresh).toBe(0)

  signInAs('hunter')
  setPage('editsched')
  writeSign(day, 'cur', '')
  expect(signShown(day).cur || '').toBe('')

  signInAs('saber')
  setPage('editsched')
  expect(chgDayCounts(day)).toEqual({ fresh: 1, all: 0 })
  expect(weekNew()).toBe(1)
})
```

**Host’s sign-off reading:** **Supported for the total net count of the current draft; contradicted as a rule for “new to you.”** An empty starting box supports “signed now = one, empty now = none.” It does not establish that every reader last saw an empty box. Commit 9 applies the reading to both.

**4. [P2] A note’s text and visibility can cancel each other’s new count**

**Failure:** Saber leaves a private Ground note containing `public`. Hunter changes its text to `scheduler-only`, then presses Make public. Both changes remain. When Saber returns, neither produces a new indicator.

The particular words make the failure unmistakable; the broader fault also combines unrelated text and visibility edits into one value chain.

**Cause:** [changesmodel.ts](/D:/raptor-work/346/rc/raptor-port/src/ui/changesmodel.ts:454), `netRows`, groups solely by date and key. Both text editing and the `sched.notePub` writer in `changeLinesFor` use the note’s key. It compares the text edit’s first value, `public`, with the visibility edit’s last value, also `public`, and deletes both from the count.

**Exact fix:**

1. Add a saved discriminator for note-visibility history rows, separate from the navigation key.
2. Set it in `changeLinesFor` when writing `sched.notePub`.
3. Preserve and validate it in `logAction` and `elogLoad`; update the saved-data contract.
4. Include that discriminator in the netting identity, so text compares only with text and visibility only with visibility.
5. Keep the existing navigation key unchanged so history still opens the note. Verify both fields can independently return to their starting values.

Host file: `raptor-port/src/zz-proof-reader-4.test.ts`

```ts
// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest'
import { DAYS } from './engine/data'
import { noteChange, txtGet, txtSet } from './engine/slots'
import { reconcileIssuedMarks } from './engine/drafts'
import { schedWrite, SCHED_TYPES } from './state/sched-commit'
import { notePub, setPage, toggleNotePub } from './state/view'
import { useMsqWorld, signInAs } from './test-support/msq-world'
import { chgDayCounts } from './ui/changesmodel'

const initialDays = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(initialDays))
})
useMsqWorld()

it('note text and visibility cannot cancel each other in the new count', () => {
  const day = 4
  const key = `gn:${day}`

  function changeVisibility() {
    const detail = JSON.stringify({ note: key, public: !notePub(key) })
    schedWrite(SCHED_TYPES.notePub, () => {
      toggleNotePub(key)
      noteChange(key)
      reconcileIssuedMarks([day])
    }, { key: detail })
  }

  function changeText(text: string) {
    schedWrite(SCHED_TYPES.text, () => {
      txtSet(key, text)
    }, { key })
    expect(txtGet(key)).toBe(text)
  }

  signInAs('saber')
  setPage('editsched')
  if (notePub(key)) changeVisibility()
  changeText('public')
  expect(notePub(key)).toBe(false)

  signInAs('hunter')
  setPage('editsched')
  changeText('scheduler-only')
  changeVisibility()
  expect(notePub(key)).toBe(true)

  signInAs('saber')
  setPage('editsched')
  expect(txtGet(key)).toBe('scheduler-only')
  expect(notePub(key)).toBe(true)
  expect(chgDayCounts(day).fresh,
    'both changes remain; they must not disappear from the new count'
  ).toBeGreaterThan(0)
})
```

**Coverage and explicit negatives**

The following is source inspection, not a claim of rendered or executed verification. Specialised surfaces are listed first.

| Surface or path | Expected sign and gesture | Result |
|---|---|---|
| Four sign-off boxes, individual clear, clear-all, publish and publish Undo | Current names; net heading; history accessible through clock/History | Finding 3. I checked the new step-date recovery and found no additional defect in the ordinary sign-off Undo path. |
| Scheduler-note text and Make public | Heading reflects remaining changes; history opens the note | Finding 4. |
| Leave War document forms and Inputs document forms | Document/Add opens the picker; one grey warning names lost/refused files | I checked their `DocField` call sites and found no missing adoption of `docPick`. |
| Failed drawer, rejected write and three-second timeout | Warning first, refusals retained, plural wording for multiple files | I checked these branches and found no additional defect in the covered same-pick cases. |
| Desktop/phone sign-out and late warning | Warning receives its reading time; next sign-in clears it | Finding 1. I checked late-warning ownership and found no additional defect when a different account is already signed in. |
| Edit Schedule day heading and Board heading | One count; press opens the appropriate history tab | Both consume the changed count model and inherit findings 2–4. |
| View-only Sched, member/admin | Working-copy count opens history; issued face has no count | I checked these guards and found no additional defect. |
| Clock, day-picker dots and OG tags | Reflect remaining changes new to the reader | All consume net results; finding 2 also affects restored puck tags. |
| Changes window, Item/Who groups, phone hidden bar | Every history line remains; Mark all as seen marks listed rows | I checked the separation from net counting and found no removal of stored/listed lines. |
| Published pending count | Continues comparing working copy with issued version | I checked its separate count path and found no replacement by history netting. |
| Version/saved-plan previews | No live-news marks on the frozen preview | I checked the preview guards and found no additional defect. |
| Saved history and Undo ownership | Step links survive reload; own changes only; sign-out clears Undo | I checked the new fields’ writer/loader and unchanged session boundary; no additional defect found there. |

The remaining production scenarios to run are the four proofs above, then the corresponding visible gestures on phone and desktop. Controls should include an entirely unseen change–Undo pair, manual move-back, mixed standing/undone changes, publish–Undo, refused Undo after another person’s conflicting edit, and a different person signing in during the warning wait.

**Promise boundaries**

- **D3461/D118:** ordinary keyed changes and linked Undo steps are netted; zero renders no count, with invisible space retained.
- **D3462/D170:** window lines remain NEW until marked seen. Heading freshness has the defects above.
- **D338:** full history and its doors remain separate from net counts; published pending retains its existing source.
- **D148:** the change adds history links, not permission to reverse another person’s work.
- **D3457/D3458/D3463:** the shared upload path carries the approved words, grey presentation and joined warning/refusal.
- **D3459:** implemented for warnings arriving after session reset, incompletely for warnings already visible.

The plan itself discloses remaining limits: chained moves can count twice; added/deleted rows and keyless input/Quals edits are not generally netted; cross-squadron people steps and history sweeps can lose reversal coverage. Those are **known coverage gaps, not ruled exceptions**, and this review does not certify them as satisfying the full promise.

**Tidiness note—filed here, not fixed**

- **Repeated:** history scans and netting run separately for total and fresh counts across days, with additional passes for the clock and tags.
- **Unclear names:** `rv`, `steps`, `ups`, `bare` and `keep` need their surrounding explanation to reveal their purpose.
- **Comments out of step:** the count cache claims to cover everything it reads, but now also reads live sign-off state; its stated dependencies were not updated. The general “new to you” explanation also overstates what reversal and sign-off handling currently preserve.

**Checks:** static read only; all four proof tests remain unrun.  
**Walk:** none.  
**Rulings:** none this session.