# [UNPUBLISH-MARKS]: the read of the build by D4964 (`96e4370f08`), and the stop (1 Jan 2027, chat 726)

**The day's notes hold** (his D4964): two Astras and an Opus, blind to each other, found nothing in them, nor in the one ending of every
command, nor in the seats a deleted person leaves. **The in-time lines failed:** both Astras found that `ui/html.ts itMarks`, rewritten in
this build, reads earlier versions with the callsigns of the wave on screen now, so a later callsign change recolours lines nobody touched.
That is the same kind of fault (a thing nobody touched wears an amendment's mark), so the build stopped and it went to him (D4856).

**Run by the host, each true:**
- New with this build: Astra 1's find 1 (any callsign; In-time lines sharing the same time words).
- Older, still there: a callsign holding a clock-like number ("VL 600", "VIPER 101") renamed (Astra 1's find 2, Astra 2's find 1); six
  ordinary renames tried by the host were right.
- Older, another fault: Save reason unchanged on a cancelled meeting that came from Inputs, a minute or more later, still makes an Undo step.

**The simpler way tried (A):** `ui/html.ts` alone as at `f429287ccc`, the rest as built. The new fault is gone. `marks-ending` 23 of 23,
`marks-doors` 16 of 16, every note case of `marks-notes`; what fails is in-time lines alone: 5 in `marks-notes` (1a, 1e, E4, and "in-times
without a distinguishing line" twice) and 10 in `marks-words` ("first typed over with second" and "two equal words pass each other" at each of
three amendments, "twins with different colours", "an older colour on the second of two equal lines", "D4531 2A", "an in-time removal colour
survives"). All are as on the live app today. Not run on A: `marks-copies-2` and `-3`, the whole suite.
**The cure both Astras tried in their copies, and passed (B):** compare frozen versions with each other, amendment n with n-1, never with the
wave on screen; give `waveMatch` the saved words, not the reformatted ones.

## The host's proof (put in `raptor-port/src/zz-reader/` to run)

    // @vitest-environment jsdom
    /* the first Astra's finds 1 and 2, run by the host (1 Jan 2027) */
    import { expect, it } from 'vitest'
    import { intime, said } from '../test-support/waiting-doors'
    import { issue, returnsThrough, times, useMarksWorld } from '../test-support/marks-kit'
    import { FRI, pend, pub, txt } from '../test-support/ground-load-kit'
    
    useMarksWorld(true)
    
    it('ASTRA1-1 a later callsign change keeps the original AL1 colours', async () => {
      await intime(0, 'IN TIME 06:00'); await intime(1, 'VL 07:00'); await pub(FRI)
      await intime(0, 'IN TIME 06:00 WX'); await intime(1, 'VL HOT 07:10'); await intime(2, 'IN TIME 06:00'); await issue(1)
      await returnsThrough(1, () => txt('ff:4.0.0.cs', 'RU'), () => expect(times()).toEqual([1, 1, 0]), (seq, stage) => {
        expect(pend(FRI)).toBe(seq < 0 ? 1 : 0)
        expect.soft(times(), stage).toEqual([1, 1, 0])
      })
    })
    
    it('ASTRA1-2 only the first in-time changed', async () => {
      await txt('ff:4.0.0.cs', 'VIPER 101')
      await intime(0, 'VIPER 101 06:00'); await intime(1, 'IN TIME 07:00'); await pub(FRI)
      await txt('ff:4.0.0.cs', 'RU')
      await intime(0, 'VIPER 101 06:10'); await intime(0, 'VIPER 101 06:00')
      expect(said().filter(x => x.where.includes('In-time'))).toHaveLength(1)
      expect.soft(times()).toEqual([-1, 0])
    })

---

> Not a walk: a read of one fix in finished code.

> The saved record: the marks, the count and the frozen versions after each kind of change, each amendment put out, withdrawn and put out again, and after Undo, Redo, a reload and a change of week.

# ASTRA 1 — Published-day amendment marks

**Three findings. One introduced by this patch, two older.** All three are reachable through today's controls. I would return the change for correction before the walk.

I read the exported copy at `f0a57c73ef048f776be90c653f3e374486c6507b`, dated 1 January 2027, 23:16:58 Singapore time. Its preparation duration was unavailable.

The handoff job blocks, evidence sheets, plan, earlier review papers and selected backlog material were withheld. I encountered historical review references in `THE-CHANGE.patch`, `ui/html.ts`, `ui/reqdoor.ts`, `engine/drafts.ts`, `state/sched-commit.ts`, `state/msq-fix-w4f1-week-reload.test.ts` and `OUTSTANDING.md`. I did not follow them into earlier reports. I encountered no other reader's report on this revision.

## 1. Changing a callsign can rewrite an earlier amendment's colours

**New with this patch.**

### What the scheduler does

1. On Friday's Scheduler Board, use a wave with callsign `VL`.
2. Enter these two in-time lines and publish the Original.

   ```
   IN TIME 06:00
   VL 07:00
   ```

3. Change the list to the following and publish AL1.

   ```
   IN TIME 06:00 WX
   VL HOT 07:10
   IN TIME 06:00
   ```

4. The first two lines wear AL1's colour. The third is plain.
5. Change only the formation callsign from `VL` to `RU`.

There is correctly **1 pending**. But the third in-time line now takes AL1's colour, although nothing about AL1 has changed.

Publishing AL2 leaves the incorrect colour in place.

| Stage | Expected colours | Actual colours |
|---|---|---|
| AL1 issued | AL1, AL1, plain | AL1, AL1, plain |
| Callsign changed | AL1, AL1, plain | AL1, AL1, AL1 |
| AL2 issued | AL1, AL1, plain | AL1, AL1, AL1 |
| AL2 withdrawn | AL1, AL1, plain | AL1, AL1, AL1 |
| Undo and Redo | AL1, AL1, plain | AL1, AL1, AL1 |
| Saved rows reloaded | AL1, AL1, plain | AL1, AL1, AL1 |
| Changed plan selected again | AL1, AL1, plain | AL1, AL1, AL1 |
| Undo a load of AL1 | AL1, AL1, plain | AL1, AL1, AL1 |

I also reproduced the reverse. Put `RU HOT 07:10` in the second line at step 3. AL1 correctly colours all three lines. Renaming the formation to RU then **takes AL1's colour off the third line**.

That second case has two changed lines and one added line in “To go out”, with no reorder or removal.

I repeated the first case further into a day's history. After AL6, the three colours were AL6, AL6, AL5. After the callsign change alone went out as AL7, a fresh start from saved storage showed AL6, AL6, AL6. The issued programme showed the same error. Looking back at AL6 still gave AL6, AL6, AL5.

**The frozen records survived. The app incorrectly reconstructs their colours.**

### Cause

`raptor-port/src/ui/html.ts:1553–1583`, `itMarks`, working with `engine/units.ts`, `waveMatch` and `formationsNamed`.

The new matching depends on the formations present on each side of a comparison. When reconstructing AL1, the code uses the Original on one side and the wave currently on screen on the other. A later callsign change can therefore alter how AL1's lines are matched.

The same error occurs further back in the history when the code skips amendments that left the in-time list alone.

### Simplest complete fix

For a waiting change, compare the current wave with the issued wave.

For an issued colour belonging to amendment *n*, compare the frozen wave in *n* with the frozen wave in *n−1*. Do this again for every earlier colour being traced. Carry the surviving line positions between those comparisons.

Keep matching waves by their stable row identity and retain the rules for removals and changes of order.

Cover callsign changes in both directions, formations added or removed, several intervening amendments, earlier colours on surviving lines, withdrawn versions and lookbacks.

**Frequency:** The particular combination of repeated wording and formation edits is uncommon. All the presses are ordinary scheduling actions. Once created, the wrong colour survives saving and reopening.

**Proof:** Test 1 below failed at all eight changed stages in the patched copy and passed on the earlier code. The temporary correction passed.

`FIND 1 | TODAY | scheduler signed in as admin ; Scheduler Board ; publish AL1 with the three in-time lines above, then rename VL to RU ; an untouched line gains AL1 colour and keeps it through publication, withdrawal and reload | D2618, D98, D4531`

## 2. An unchanged in-time line can receive dots and a new amendment colour

**Older. Reproduced with and without the patch.**

### What the scheduler does

1. Set a formation's callsign to `VIPER 101`.
2. Publish the following lines.

   ```
   VIPER 101 06:00
   IN TIME 07:00
   ```

3. Change the formation callsign to `RU`.
4. Change the first in-time to `VIPER 101 06:10`.
5. Type it back to `VIPER 101 06:00`.

Without the old callsign in the wave, the time reader now saves the first line as `VIPER 01:01 06:00`.

“To go out” records one in-time change. No in-time was removed or moved.

Nevertheless, **both lines receive waiting dots. Both take AL1's colour when published.** The second line has never been touched.

### Cause

`raptor-port/src/ui/html.ts:1553–1574`, `itMarks`, particularly `shown`.

`engine/restore.ts:86`, `dayKeys`, and `engine/units.ts:135–150`, `waveLines`, compare the saved lists. The colour calculation first reformats both lists using the callsigns on the present wave.

That makes the old and new first lines appear identical to the colour calculation. It consequently falls into the rule that marks every remaining line when a list has been removed from or reordered.

Here neither happened.

### Simplest complete fix

Give the count and the colour calculation the same saved strings on each side of `waveMatch`. Share the conversion that supplies those strings.

Keep display formatting separate. Preserve the agreed treatment of a genuine removal or reorder.

Cover callsigns containing three or four digits, lines entered before their formation exists, subsequent callsign changes, typing back, and older colours on neighbouring lines.

**Frequency:** Uncommon, but the numerical callsign and time conversion are supported uses. No old stored data is needed.

**Proof:** Test 2 below produced `[-1,-1]` instead of `[-1,0]`, then `[1,1]` instead of `[1,0]`, on both versions of the code. The temporary correction passed.

`FIND 2 | TODAY | scheduler signed in as admin ; Scheduler Board ; publish VIPER 101 and two in-time lines, rename the formation and edit the first time back ; the unchanged second line gets dots and AL1 colour although To go out names only one in-time change | D98, D2618, D4309, D4531, AM20`

## 3. Saving the same cancellation reason still takes an Undo step on a filed meeting

**Older. The promised behaviour is incomplete.**

### What the scheduler does

1. File a Friday meeting through Inputs so that it has a Ground Programme row.
2. Publish Friday.
3. Cancel that meeting from the board with reason `WX`.
4. Publish AL1.
5. Later, reopen the cancellation and press **Save reason** without changing `WX`.
6. Press Undo once.

The count remains zero, correctly. But Undo leaves AL1 published. It has spent its step undoing the unchanged save.

The test recorded 12 Undo entries before Save reason and 13 afterwards.

### Cause

`raptor-port/src/ui/board.ts:757–780`, `cxCommit`, and `:1336–1340`, the Ground Programme cancellation button.

A row that came from Inputs goes through `ui/reqdoor.ts:401–483`, `rowMark`. It assigns the same cancellation and reason again, then calls `stampChanged` unconditionally.

`state/inputstamp.ts`, `stampChanged`, records a new change time. That is enough to create an Undo entry even though the reason is unchanged.

The supplied unchanged-reason tests use an ordinary Ground Programme row. They do not exercise this other route.

### Simplest complete fix

Before stamping an input cancellation, compare its existing cancellation state and trimmed reason with the requested state and trimmed reason. An identical answer should finish without writing the input.

Keep the existing checks for permission and for actually bringing an input back. A changed reason must still make one step.

Cover an empty reason, spaces around the same reason, the Original already carrying the cancellation, an issued amendment carrying it, a meeting spanning days, and a real subsequent edit.

**Frequency:** Ordinary. Reopening a cancellation to check its reason and pressing Save is enough. A test that keeps the clock fixed can conceal it.

**Proof:** Test 3 below failed identically before and after this patch. The temporary correction passed.

`FIND 3 | TODAY | scheduler signed in as admin ; Ground Programme on Scheduler Board ; reopen a cancelled meeting filed through Inputs, save its unchanged reason and press Undo ; Undo is spent on the unchanged save and AL1 remains published | the stated Save reason rule, engine-rules.md lines 4423–4425`

## Failing proof tests

This is the complete three-test file I ran in `raptor-port/src/zz-reader/record.test.tsx`. The helpers use negative numbers for waiting marks, positive numbers for issued colours and zero for plain words.

```tsx
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { intime, said } from '../test-support/waiting-doors'
import { useMarksWorld, issue, times, steps, returnsThrough } from '../test-support/marks-kit'
import { FRI, pub, pend, txt, file, inp, on, settle, sheet, undo, ver } from '../test-support/ground-load-kit'
import { press } from '../test-support/waiting-kit'
import { cxCommit } from '../ui/board'

useMarksWorld(true)

it('a later callsign change keeps the original AL1 colours', async () => {
  await intime(0, 'IN TIME 06:00')
  await intime(1, 'VL 07:00')
  await pub(FRI)
  await intime(0, 'IN TIME 06:00 WX')
  await intime(1, 'VL HOT 07:10')
  await intime(2, 'IN TIME 06:00')
  await issue(1)
  await returnsThrough(1, () => txt('ff:4.0.0.cs', 'RU'),
    () => expect(times()).toEqual([1, 1, 0]),
    (seq, stage) => {
      expect(pend(FRI)).toBe(seq < 0 ? 1 : 0)
      expect.soft(times(), stage).toEqual([1, 1, 0])
    })
})

it('only the first in-time changed', async () => {
  await txt('ff:4.0.0.cs', 'VIPER 101')
  await intime(0, 'VIPER 101 06:00')
  await intime(1, 'IN TIME 07:00')
  await pub(FRI)
  await txt('ff:4.0.0.cs', 'RU')
  await intime(0, 'VIPER 101 06:10')
  await intime(0, 'VIPER 101 06:00')
  expect(said().filter(x => x.where.includes('In-time'))).toHaveLength(1)
  expect.soft(times()).toEqual([-1, 0])
  await issue(1)
  expect(times()).toEqual([1, 0])
})

it('Save reason unchanged on a meeting filed through Inputs', async () => {
  await file(['pike'], FRI)
  const save = async () => {
    const i = sheet(FRI).ground.findIndex((g:any) => g.src === inp().iid)
    expect(i).toBeGreaterThanOrEqual(0)
    press({ grcx: '4.' + i })
    cxCommit(true, 'WX')
    await settle()
    expect(inp().cxr).toBe('WX')
  }
  await pub(FRI)
  const orig = ver(FRI)
  await save()
  await issue(1)
  const n = steps()
  on(15, 9)
  await save()
  expect(pend(FRI)).toBe(0)
  expect.soft(steps()).toBe(n)
  await undo()
  expect(ver(FRI)).toBe(orig)
})
```

| Proof | Earlier code | Submitted patch | Temporary corrections |
|---|---|---|---|
| 1. Earlier colour after callsign change | Pass | **Fail** | Pass |
| 2. Numerical callsign and untouched neighbour | **Fail** | **Fail** | Pass |
| 3. Unchanged reason on an input | **Fail** | **Fail** | Pass |

I reversed `THE-CHANGE.patch` to run against the earlier code and reapplied it afterwards. The temporary corrections were experiments only. None remain.

## What I found sound

### Notes

I found no further failure of the word-based rule. In particular, I found no reason to reinstate matching by hidden identity.

The tested typed swaps, repeated words, deletion and retyping, changed order, earlier colours and returns through amendments behaved as intended. I excluded the expressly accepted exchange of colour or dots between identical notes.

### Saved records and frozen versions

I ran an additional storage exercise using the app's storage startup, saving, flushing, detaching and starting again from a memory-backed store populated with the roster.

The following checks passed before reaching finding 1.

- Original, AL1, AL2 and AL3 retained their separate note and in-time colours.
- Withdrawing AL3 restored the two waiting changes against AL2.
- Undo restored the previous frozen records. Redo restored the withdrawn state.
- Changing week and returning, then starting storage afresh, retained the marks, counts and frozen records.
- Publishing again used AL3.
- Loading AL1 onto another plan, changing plans and loading the current version again preserved the issued history.
- A member filing a meeting changed the visible pending work without rewriting Friday's saved schedule row.
- Deleting a seated person from Admin marked the emptied seat. The mark survived restarting storage, and the frozen programme remained intact.

The later AL6–AL7 colour failure disappeared under the temporary correction, including after restarting storage.

### Command endings and neighbouring days

I traced the command ending, mark-only changes, publication, withdrawal, the deferred pass, the raw scheduling ending outside a command and the recorded mark collections.

I found no additional reproducible case of a changed published day missing the rebuild, a neighbouring day being saved without cause, a refused command retaining changes, or a read-only week being rewritten.

The cross-day seat checks and the checks for deleted and posted-out people passed.

### Undo and Redo

The supplied random 70-press test accepts either zero or one step before checking the changes that did receive a step.

I ran a separate copy with a stronger requirement of **exactly one step whenever the day changed and exactly zero otherwise**. It passed, including the existing checks that Undo and Redo return the same day and marks.

Finding 3 is on the separate input route.

### Test strength

`THE-TESTS.patch` adds nine files, seven test files and two supporting files. It replaces no existing test or assertion. I found no weakened existing test.

The random test's allowance for zero steps on a changed day is a coverage gap worth tightening. The stronger version already passes.

## Checks run

Each supplied test file ran separately under the requested Raptor project.

| Supplied test file | Passed |
|---|---:|
| `engine/marks-match.test.ts` | 2 |
| `ui/marks-ending.test.tsx` | 23 |
| `ui/marks-words.test.tsx` | 40 |
| `ui/marks-doors.test.tsx` | 16 |
| `ui/marks-notes.test.tsx` | 42 |
| `ui/marks-copies-2.test.tsx` | 48 |
| `ui/marks-copies-3.test.tsx` | 72 |
| **Total** | **243** |

Additional checks included the stricter random test, the three pasted reproductions, the reverse colour case, fresh storage startup through AL7, comparison against the earlier code, and temporary corrections.

No test file was refused for GitHub execution. No `PC BUSY` response was counted as a result.

## Closing

**Recommendation:** Correct the historical wave comparison before the walk. Correct the separate saved-string mismatch and the unchanged input cancellation alongside it. Retain the supplied tests and add the three reproductions above.

The exported copy is restored. I verified the original bytes of all eleven application files touched during comparison or experimentation. I removed my temporary tests. No commit or push was made.

**Rulings:** None taken or changed during this read. No accepted identical-note colour exchange is reported as a fault.

**Not checked:** Browser appearance, physical devices, the whole suite, a production build, real database persistence, or every possible sequence of presses. The temporary corrections received focused verification only. This was a blind code and saved-record read, not a walk.

---

# ASTRA 2 — Blind read

> Not a walk: a read of one fix in finished code.

> Each action from its button to the saved record by every route that changes, files, withdraws, re-publishes, loads or picks a plan, deletes or posts out a person; every refusal on those routes, each shown still to work; then the missing call site.

**Verdict — two findings.** One involves an untouched in-time line acquiring an amendment colour. The other leaves an extra Undo step when an unchanged cancellation reason is saved on a meeting.

**Copy reviewed:** `f0a57c73ef048f776be90c653f3e374486c6507b`, exported 1 January 2027 at 23:16:58 Singapore time. This is the exported copy's own commit.

**Blindness:** The withheld job blocks, evidence sheets, plan and earlier-round papers were absent. Historical findings appeared in comments in the supplied change, `ui/html.ts`, `ui/interactions.ts` and `ui/marks-ending.test.tsx`. A search also surfaced a historical entry in `docs/superpowers/specs/2026-09-24-amendment-behaviour-register.md`. I stopped there. I did not read another current review.

## Finding 1 — An untouched in-time line takes AL1's colour

**The patch introduces a new form of an older fault.**

### What the scheduler does

1. Give a formation the callsign **VL 600**.
2. Enter three in-time lines, `VL 600`, `HELO 07:00` and `RU 07:10`.
3. Publish the Original.
4. Change the first line to `VL 06:00`. Publish AL1. Only that line has AL1's colour, correctly.
5. Change the callsign to **VL**. Leave the in-time lines alone.
6. Change RU to `RU 07:20`, then publish AL2.

HELO has never changed.

| Stage | Expected | Actual |
|---|---|---|
| After AL1 | VL coloured | Correct |
| Callsign shortened | VL retains AL1 | All three take AL1 |
| RU retimed | VL retains AL1, RU waits | HELO also takes AL1 |
| AL2 published | VL in AL1, RU in AL2 | HELO remains in AL1 |

At step 5, “To go out” correctly lists only the callsign change. I also checked the board's generated contents directly. It gives the untouched line AL1's colour.

A second sequence produced a waiting dotted line under HELO as well. Shorten the callsign before editing the first in-time, change that time to 06:10 and then to 06:00. Both lines acquire dots, although only the first in-time appears in the list of changes.

### Cause

`raptor-port/src/ui/html.ts`, `itMarks`, lines 1553–1579.

The colour calculation takes the **current** formation names and uses them to interpret the words of every earlier version.

While the callsign is VL 600, the number 600 belongs to the name. Once the callsign becomes VL, the historical text `VL 600` is interpreted as `VL 06:00`.

That makes two different saved lines appear identical to the colour calculation. It concludes that the amendment only changed the list and colours every surviving line.

The count uses the saved words in `engine/units.ts`, `waveLines` and `waveMatch`. The two calculations therefore still receive different lists despite sharing the matching routine.

### Old versus new

I ran the same test with the entire change reversed.

- The callsign change alone wrongly coloured every line on both versions.
- After RU was retimed, the old code lost VL's earlier colour and left HELO plain.
- The new code correctly recovered VL's colour but incorrectly gave it to HELO too.

The false colour surviving the subsequent in-time edit and publication is new.

### Simplest complete fix

Give `waveMatch` the same saved in-time strings that the count receives, at every step through the earlier versions. Keep clock formatting in the display calculation.

I tried this temporarily. Both failing sequences passed.

Keep the checks for numerical callsigns being renamed or removed, earlier amendments, repeated words, genuine removal-only changes, genuine order-only changes and another line being retimed afterwards.

These are ordinary controls. The particular combination of a numerical callsign and wording that can also be read as a clock time is less common.

### Failing test

```ts
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMarksWorld, times, issue } from '../test-support/marks-kit'
import { intime, said } from '../test-support/waiting-doors'
import { txt, pub } from '../test-support/ground-load-kit'

useMarksWorld(true)

it('a later callsign edit leaves HELO plain', async () => {
  const cs = 'ff:4.0.0.cs'
  await txt(cs, 'VL 600')
  await intime(0, 'VL 600')
  await intime(1, 'HELO 07:00')
  await intime(2, 'RU 07:10')
  await pub(4)

  await intime(0, 'VL 06:00')
  expect(times()).toEqual([-1, 0, 0])
  await issue(1)
  expect(times()).toEqual([1, 0, 0])

  await txt(cs, 'VL')
  expect(said().map(x => x.what)).toEqual(['VL 600 → VL'])
  expect.soft(times()).toEqual([1, 0, 0])

  await intime(2, 'RU 07:20')
  expect.soft(times()).toEqual([1, 0, -2])
  await issue(2)
  expect.soft(times()).toEqual([1, 0, 2])
})
```

The three failing comparisons received `[1,1,1]`, `[1,1,-2]` and `[1,1,2]`.

FIND 1 | TODAY | Saber, scheduler admin ; Friday Scheduler Board ; shorten VL 600 to VL after AL1, retime RU and publish AL2 ; untouched HELO wears AL1's colour | D98, D2618, D2971, D4531 and AM20

## Finding 2 — Save reason still consumes Undo on an accepted meeting

**Older fault. The promised correction does not cover this route.**

### What the scheduler does

1. File a meeting for Nomad so that it appears on Friday's Ground Programme.
2. Publish Friday.
3. Cancel that meeting using its CX button. Enter `WX`.
4. Publish AL1.
5. A minute later, reopen CX and press **Save reason** with `WX` unchanged.
6. Press Undo once.

The pending count remains zero, correctly. But the meeting now says it was changed by Saber at 07:01.

Undo consumes that change of time. AL1 remains published. The scheduler needs another Undo to undo the publication.

I reproduced this on a shared meeting too. A subsequent genuine reason change produced two Undo steps in total, where there should have been one.

### Cause

`ui/board.ts`, `boardMbtn` at line 1336 and `cxCommit` at line 757, send an accepted meeting's cancellation through its underlying input.

`ui/reqdoor.ts`, `rowMark` at line 401, saves the reason and calls `stampChanged` unconditionally. `state/inputstamp.ts`, line 62, records a new edit time.

That is a real change to the saved input record. The new command ending correctly removes unnecessary amendment marks, but it cannot remove this unnecessary input edit.

The supplied Save reason tests cover ordinary programme rows, including a manually created Ground Programme row. The accepted meeting takes a different route.

### Old versus new

The same test failed before and after the patch. Both versions created the extra step and changed the displayed edit time.

### Simplest complete fix

In `rowMark`, after the existing permission and record checks, return success without saving when the input is already cancelled and the trimmed reason equals the stored reason.

I tried that temporarily. The extra step disappeared. A genuine change from `WX` to `LATE` still produced one step, and Undo and Redo restored the correct reason and pending count.

Cover single-person and shared meetings, empty reasons, surrounding spaces, a later time, another scheduler, an original cancellation, a genuinely changed reason and restoring a cancelled item. Preserve the existing checks before restoration where an OIL answer is required.

These are ordinary presses.

### Failing test

```ts
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { useMarksWorld, issue, steps } from '../test-support/marks-kit'
import { friday } from '../test-support/waiting-doors'
import {
  pub, pend, undo, ver, file, inp, settle, on
} from '../test-support/ground-load-kit'
import { press } from '../test-support/waiting-kit'
import { boardHTML, cxCommit } from '../ui/board'
import { placedLine } from '../ui/placedline'

useMarksWorld(true)

it('saving an unchanged meeting reason leaves Undo on AL1', async () => {
  await file(['pike'], 4)
  await pub(4)

  const cancel = async () => {
    const i = friday().ground.findIndex(
      (g:any) => g.src === inp().iid
    )
    expect(boardHTML(4)).toContain('data-grcx="4.' + i + '"')
    press({grcx: '4.' + i})
    cxCommit(true, 'WX')
    await settle()
    expect(inp().cxr).toBe('WX')
  }

  await cancel()
  await issue(1)
  const n = steps(), stamp = placedLine(inp())
  on(15, 7, 1)
  await cancel()

  expect.soft([pend(4), steps()-n]).toEqual([0, 0])
  expect.soft(placedLine(inp())).toBe(stamp)
  await undo()
  expect(ver(4)).toMatch(/#0$/)
})
```

The test received `[0,1]`. The displayed record acquired `changed by Saber · 15 Jul 26, 07:01`. The version after Undo was still `#1`.

FIND 2 | TODAY | Saber, scheduler admin ; Friday Scheduler Board, accepted Ground Programme meeting ; reopen CX and save the unchanged reason, then Undo ; the meeting acquires a false edit time and Undo leaves AL1 published | the stated unchanged Save reason requirement and D724's last-change reading

## What I found sound

- **Notes.** The count and marks now use the same matching calculation. I found no further fault in typed swaps, deletion and retyping, changed order, equal copies or earlier colours. I respected the accepted ambiguity over identical notes.
- **Withdrawal and reissue.** Changing the version alone reaches the new ending. The correction can be republished under the same number, including when it has returned to the previous version's contents. Signatures must be supplied again.
- **Plans and loading.** Three amendments, withdrawal, reissue, switching plans, loading an older issue, Undo, Redo and leaving and returning to the week restored the expected marks.
- **Member filings.** Filing for the signed-in member's own person did not write a published schedule record. The derived programme and count still reflected the filing.
- **People.** Deletion and posting with the Delete outcome marked emptied seats, including changes made away from the affected week. Frozen issues stayed intact. Overseas and SANS outcomes retained their current separate behaviour. Automatic removal after overseas posting is already filed under `[ARCHIVE-SEATS-EMPTY]`.
- **Refusals.** I exercised unsigned publication, missing times, no changes awaiting ordinary publication, preview withdrawal, cancelled loading, invalid and already-live plan choices, read-only weeks, a meeting spanning a protected week, repeated rejection, member permissions, self-deletion, master deletion, missing posting outcome and a deliberately refused nested command.
- **Other days.** I found no unintended write to a neighbouring published day. The cross-day seat and meeting drag tests passed in both directions, including refusal and rollback.
- **Missing call site.** I traced the removed calls, direct schedule writes, input batches, publication commands, posting and deletion commands, restoration, the raw ending and the later pass that brings the displayed rows into step. I found no further reachable missing call that left incorrect marks.
- **Test weakening.** All nine files in the supplied test patch are additions. Seven are test files and two provide test support. No existing assertion was removed or weakened by that patch.

## Checks run

Each file ran separately.

| Supplied test file | Passed |
|---|---:|
| `engine/marks-match.test.ts` | 2 |
| `ui/marks-doors.test.tsx` | 16 |
| `ui/marks-ending.test.tsx` | 23 |
| `ui/marks-notes.test.tsx` | 42 |
| `ui/marks-words.test.tsx` | 40 |
| `ui/marks-copies-2.test.tsx` | 48 |
| `ui/marks-copies-3.test.tsx` | 72 |
| **Supplied tests** | **243** |
| `leavewar/unpublish-al-oil.test.tsx` | 4 |

My final focused checks produced eight passes and four failures covering the two findings. All twelve passed with the two temporary corrections. After restoring the supplied code, the same four failures returned. Eight further posting, filing, withdrawal and refusal checks passed.

I reversed and reapplied the production patch for the comparisons. I removed my proof files and verified all eleven application files touched during the experiments byte for byte against the exported commit. The working copy is clean.

**Rulings:** None made during this review.

**Not checked:** No browser, physical device, build or whole suite, as instructed. I did not exhaust every possible combination of permissions, OIL answers, posting dates and refusal conditions. The displayed results were checked through the application's own generated contents and controls.

**Walk:** Not undertaken. This was a blind code review.

---

# The Opus

**First sentence of the brief:** "Not a walk: a read of one fix in finished code."
**Last sentence of the brief:** "Who may act, and whether anyone's press can now write a day, a squadron's or a person's data it may not (the security read); his rulings on the marks (the full rows above) word by word against what the app now shows; safety and lost work; whether any test was weakened; and say so if the design itself is wrong."

**Copy:** `D:/raptor-work/726/read3/c-opus`, commit `f0a57c73ef048f776be90c653f3e374486c6507b`.
**Withheld material met:** no reader's or walker's report. A keyword grep of `OUTSTANDING.md` and the full rulings rows printed a few unrelated lines. I read nothing further in them.

## Result
I found no fault in the fix and nothing that should hold it. There is one small, older leftover beside it, below. The design, one working-out run at every command's ending, looks right to me.

## Finding

**1. "Save reason" with the reason unchanged still writes a second line in the change history. Small, and older than this patch.**
- **What a person does:** the row's CX is already out as AL1 with the reason WX. The admin opens CX on that row again and presses Save reason without changing it.
- **What they see:** as intended, no mark, no pending and no Undo step. But the day's history gains another line saying the row was cancelled for WX, though nothing changed. That line now has no Undo step behind it.
- **Where:** `src/ui/board.ts`, `cxCommit`. `logAction` runs whether or not `before` equals `value()`.
- **Simplest fix:** when `before === value()`, close the window and return before `markEdit`, `after`, the epilogue, the log line and the note.
- **Nearby cases the fix must hold:**
  - a reason differing only by spaces at its ends, which `value()` already trims;
  - "Restored" pressed on a row that is not cancelled;
  - a draft day;
  - a jet's line, where `after` rolls up the whole line's CX;
  - the `via` road, for an input's row, which returns earlier.
- **Proof:** `src/zz-reader/cxline.test.tsx`. It compares against a dummy value so that the failure prints the numbers; it is a probe, not a ready regression test. The numbers are [history lines holding "CX", Undo steps, mark on the row, pending], before and then after the second press:
  - with the patch: `[1, 11, 1, 0]` → `[2, 11, 1, 0]`
  - patch taken off: `[1, 11, 1, 0]` → `[2, 12, -2, 0]`

  So the extra history line is old. The false waiting mark and the empty Undo step are what this patch cured.
- **How ordinary:** easy to do, harmless. I found no ruling that forbids the line, and I did not check whether the owner was told about it along with the mark and the step.

`FIND 1 | TODAY | an admin (Saber) ; on the Scheduler Board, a published day ; CX on a row already cancelled "WX", Save reason with the words unchanged ; one more history line for a change that changed nothing | no ruling found`

## What I found sound

**Security (who may write what)**
- `touchedDays` takes a published day only if its content, its marks or its current version differ from the command's before-image. It compares on the unit in view's own week key.
- A read-only week is skipped twice, in `applyEnd` and in `reconcileIssuedMarks`.
- A member (Ranger) filed, re-timed and deleted his own meeting on a published Friday, with Undo and Redo, before and after an amendment. No day, book or mute record was written.
- An edit of Thursday wrote nothing of Friday.
- A person's Delete shows its marks without saving them, because `rederive` runs after the command and the baseline follows it.
- `commitUnpublish` keeps its permission and preview checks ahead of any write. Moving the rebuild to the ending changes only the order.

**Rulings against what the app shows**
- **D4964:** held after every press of the random runs. Of each wording, exactly the extra copies wait, and an earlier colour stays on its words.
- **D4965:** a note or row that only moved gets no painted mark. In-time lines stay as built: a new order alone marks the whole list. A new order together with a changed line marks only the changed line, also as before.
- **D4963:** I checked one part directly: cancelling a line dots both its callsign and its remarks. New standby waves and blocks agreed with the rebuild and the count.
- **D98, D4165, D2618:** held.

**Marks against the count**
- No day read "0 pending" with a waiting mark, and none the other way round, except one kind: a deleted Unavailable input (Nomad's OD) counts 1 with no mark in the day's book. That is the input's own filing, which has no box on the day, so it is not a find.

**Missing call sites**
- I followed every writer of `pending`, `changes` and `added`, and every command that joins the schedule store. All end in `applyEnd` or in `rederive`.
- Nothing still uses the removed resolver.
- The screen's repaint is held until after the ending, so it reads settled marks.

**Tests**
- `THE-TESTS.patch` only adds new files. It changes or removes no existing test, so nothing in it was weakened.
- The new tests do bite. With the patch taken off: `marks-doors` 13 of 16 fail, `marks-ending` 16 of 23, `marks-notes` 25 of 42.

## What I ran (all with the patch on unless said)

My own tests, in `D:/raptor-work/726/read3/c-opus/raptor-port/src/zz-reader/`:

| Test | What it does | Result |
|---|---|---|
| `fuzz1.test.tsx` + `fuzz-kit.ts` | 14 random runs of 220 turns each, about 45 kinds of press: notes, in-times, seats, lines, rows, CX, drags, sort, a meeting filed/re-timed/rejected/accepted/deleted, amend, Unpublish, plans, loads, Undo, Redo, another week. After each turn: the book equals a fresh rebuild, the baseline is clean, marks agree with the count, D4964 worked out separately, at most one step for an ordinary press, no command where nothing changed | 14 of 14 pass |
| `intimes.test.tsx` | 6 runs of 90 turns. Each in-time line's colour, older ones too, against a separate replay of the issued versions | 6 of 6 pass |
| `wide.test.tsx` | People deleted between an edit and its Undo, a plan, a load and an Unpublish; a member's presses; SC, AVALON, BB and flying waves; a duty block; a scheduler note made public; MAIN/SPARE and Flies; a seat dragged between two published days and back | 4 of 4 pass |
| `cxline.test.tsx` | Finding 1 | shows the numbers above |

- The early failures of `fuzz1` and `wide` were faults in my tests, not the app: my rebuild reordered the marks, I picked the plan already in use, Undo ran past the publish, and my count check included input filings. I corrected the tests and ran them again.
- `who.test.tsx` is only the probe that explained the input-filing case, and it fails on purpose.

Existing tests, all green: `marks-ending` 23, `marks-doors` 16, `marks-notes` 42, `marks-match` 2, `al-gaps` 16, `al-older` 29, `al-emptied` 31, `unpublish-commit` 10.

I took the patch off twice to compare and put it back each time. The app's files now match the commit exactly; only `src/zz-reader/` is extra.

## Not checked
- The running app in a browser, and how the dots look.
- `marks-copies-2`, `marks-copies-3`, `marks-words` and `marks-rebuilt`, which I did not run; the whole suite, the build, and the browser tests.
- D4963's empty boxes and MAIN, SPARE and FLIES tags, one by one.
- In-time lines with equal words in the older-colour replay. My replay uses different words only; the repo's own copies tests cover equal ones.
- Traffic lines' own marks, beyond reading that this patch leaves them alone.
- Sheets saved before rows had ids, which is demo data only (D56).
- A posting out on its date by a test of my own. I relied on `marks-doors`, which covers it and passes.

FIND 1 | TODAY | an admin (Saber) ; on the Scheduler Board, a published day ; CX on a row already cancelled "WX", then Save reason with the words unchanged

---

# Question 14, and his question on a position tagged to each line (2 Jan 2027, just after midnight): what Astra was asked and said

His words: "Astra what do u think. Anyway does setting like a line position on the app make sense to fix all these position problems? Like in the tables, each input on the schedule also has a position tagged to it." Astra advises B; the host still recommended A. **His answer, word for word (2 Jan 2027, soon after midnight, to chat 726): "B".** Told with it: a position number would not help; a lasting hidden tag on each In-time and Traffic line would, beside the words and never instead of them, with the move to the shared database (`docs/data-model.md`, "lasting identities"). A choice for this job, so no ruling number.

## 1. I recommend B — mend it now.

An amendment’s colour tells someone what changed when. Renaming a formation later should never change that answer.

I reproduced the fault with two 06:00 lines. After the rename, both wore the old amendment’s colour. Comparing the saved versions correctly picked out only the edited line.

Use each amendment’s saved words and callsigns alongside the preceding version’s. Keep the existing counting rules. Compare the working copy with the published version separately.

A is cheaper, but leaves known mistakes. I think the fresh design check, build and three reads are worth it for a record people rely on.

## 2. Would tagging every line help?

**A position number — no.** The app already knows which line is first, second or third. Saving that number could help identify an edit where nothing moves. But deleting the first line changes every position below it. Dragging and Auto sort do the same. It would add bookkeeping without curing the rename fault.

**A permanent hidden tag — yes, for tracking lines.** It could follow a line through sorting, distinguish identical copies and tell which copy was deleted. It would help with both In-time and Traffic.

But using tags alone to decide colours brings back the notes problem.

- Delete and retype the same words and the new tag suggests a change.
- Type two lines’ words over each other and the tags suggest two edits.
- The count could say nothing changed, or only the order changed, while the colours say otherwise.

Tags alone also cannot stop earlier words being read using today’s callsigns.

**I would add tags at the shared database move.** The current table design keeps both lists as text within each wave. The separate plan for bringing back “New to you” already provides for lasting tags before the table format is settled.

That deserves its own checked step. Copies and templates need fresh tags. Saved plans, Undo and restored versions need to retain them. Older published versions need to remain readable without inventing identities.

**Keep words in charge of what changed. Use tags to help identify which line.**

Rulings: None this session.

Not checked: The running app, full tests or database. I read the code and ran isolated comparisons. No files changed.