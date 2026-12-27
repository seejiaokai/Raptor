**One finding survives: a required bell line is permanently omitted when its reader is posted overseas in the same automatic run. Severity: medium.**

This is a static code finding. I did not run tests, start the app, or change any file. The complete proposed regression test is below; it has **not been run and produced no output**.

**1. Two overseas postings silently lose one reader’s Plan-ended line**

**Setup and presses**

1. Hunter is 142’s admin and holds Plan of 149. Saber is a master admin in 142.
2. As Saber, open Admin → Users, make Ranger a master admin, and save. Ranger remains active throughout, so neither posting removes the last admin.
3. Sign in as Ranger. In 142’s Leave War, post Hunter and Saber to **Overseas Sqn**, both effective 16 July.
4. Keep 142 loaded. After midnight, focus the app so its automatic posting run processes both men.
5. On 17 July, Ranger restores Saber through Admin → Users.
6. Sign in as Saber, open the bell, and switch 149 on.

**Actual, established by the code:** Hunter and Saber are archived together. Kestrel and Ranger receive Hunter’s unsigned “Plan of 149 ended: posted out overseas” line. Saber’s copy is never saved, so it remains absent after his restoration.

**Required:** Saber also receives a saved copy because he was an active master admin **before the command**. D2808, as specified by [the review brief](/D:/rr/s2-222u2l-astra/READ-BRIEF.md:9) and [Brief 2 §3.4](/D:/rr/s2-222u2l-astra/raptor-port/docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md:345), requires that audience. Nobody pressed to run these dated postings, so Ranger also receives a copy; Hunter does not receive his own squadron line.

**Cause**

- [sync.ts:3331](/D:/rr/s2-222u2l-astra/raptor-port/src/leavewar/sync.ts:3331) captures access before the batch. Its loop archives both men at line 3346, before calling `tellAccess` at line 3382.
- [acctlines.ts:225](/D:/rr/s2-222u2l-astra/raptor-port/src/state/acctlines.ts:225) correctly calculates the audience from the saved before-command records.
- [notices.ts:1100](/D:/rr/s2-222u2l-astra/raptor-port/src/state/notices.ts:1100) then filters that audience through `here(t)`. [That predicate at line 487](/D:/rr/s2-222u2l-astra/raptor-port/src/state/notices.ts:487) reads the **current** roster and rejects archived people. It therefore discards Saber.
- [perms.ts:4803](/D:/rr/s2-222u2l-astra/raptor-port/src/state/perms.ts:4803) calculates the correct required audience, but checks only lines actually written. It returns success at line 4818 without checking for unused required recipients. The incomplete notification set is accepted.

**Exact fix**

1. Give `noticePlanLine` an explicit delivery mode for an audience already validated against a captured before-command world. Have `tellAccess` use that mode.
2. In that mode, do not recheck recipients against the changed live roster. Keep the subject exclusion, human-presser exclusion, and duplicate protection. Preserve existing eligibility checks for other callers.
3. In the system posting branch of `planLineViolation`, reject the command if any required recipient remains unused after validating its notices. Also adjust the early return at [line 4732](/D:/rr/s2-222u2l-astra/raptor-port/src/state/perms.ts:4732) so this check runs when a posting writes **zero** Plan lines.
4. Run the regression below, then cover the same batch with Hunter’s outcome set to Delete, and a negative case where Saber was already archived before the command.

**Complete proposed test file**

Place at `raptor-port/src/state/msq-s2-u2l-before-audience.astra.test.ts`.

```ts
// @vitest-environment jsdom
import { expect, it } from 'vitest'
import {
  withThird,
  signInAs,
  PID,
  ACCT,
  on,
  pastMidnight,
} from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { adminLineAudience, saveAccess } from './accounts'
import {
  NOTICES,
  noticesFor,
  noticeWords,
  type Notice,
} from './notices'
import { setBellSquadron } from './bellsqn'
import { todayIso } from './units'
import {
  postOut,
  restoreArchivedPerson,
} from '../leavewar/sync'

withThird()

function hunterOverseasLine(n: Notice): boolean {
  const p = n.what[0]
  return n.u === 'u149'
    && p?.k === 'sqplan'
    && p.who === PID.hunter
    && p.c === 'overseas'
}

const lines = (): Notice[] => NOTICES.filter(hunterOverseasLine)

it('keeps the before-command reader when two overseas postings run together', () => {
  // Admin > Users: Saber makes Ranger a master admin.
  // Ranger stays active, avoiding every last-admin restriction.
  signInAs('saber')
  expect(saveAccess(ACCT.ranger, {
    role: 'admin',
    master: true,
  })).toBeNull()

  signInAs('ranger')

  expect(adminLineAudience('u149').sort()).toEqual([
    PID.hunter,
    PID.kestrel,
    PID.ranger,
    PID.saber,
  ].sort())

  // Leave War > Post out: both future postings are saved normally.
  expect(postOut(PID.hunter, '2026-07-16', 'overseas')).toBe(true)
  expect(postOut(PID.saber, '2026-07-16', 'overseas')).toBe(true)
  expect(lines()).toHaveLength(0)

  // The installed app clock wakes through the window focus event.
  expect(pastMidnight()).toBe('2026-07-16')
  expect((PEOPLE as any)[PID.hunter].archived).toBe(true)
  expect((PEOPLE as any)[PID.saber].archived).toBe(true)

  // D2808 / Brief 2 §3.4: readers are those BEFORE the command.
  // The automatic run has no human presser to exclude.
  expect.soft(
    lines().map(n => n.to).sort(),
    'Saber must retain his copy despite being archived in this batch',
  ).toEqual([
    PID.kestrel,
    PID.ranger,
    PID.saber,
  ].sort())

  expect(lines().every(n =>
    n.by == null && n.day === '2026-07-16'
  )).toBe(true)

  const firstIds = lines().map(n => n.id).sort()
  window.dispatchEvent(new Event('focus'))
  expect(lines().map(n => n.id).sort()).toEqual(firstIds)

  // Admin > Users > Archived > Restore, with the new post-in date.
  on(17, 9)
  expect(restoreArchivedPerson(PID.saber, todayIso())).toBe(true)
  expect((PEOPLE as any)[PID.saber].archived).toBeFalsy()

  // Saber returns with his master mark, then switches 149's bell on.
  signInAs('saber')
  expect(setBellSquadron('u149', true)).toBe(true)

  expect(
    noticesFor(PID.saber)
      .filter(hunterOverseasLine)
      .map(n => noticeWords(n).what),
  ).toEqual([
    'Plan of 149 ended: posted out overseas',
  ])
})
```

Run from `raptor-port` with:

```text
npm test -- src/state/msq-s2-u2l-before-audience.astra.test.ts
```

**Not run.** The predicted failures are the missing Saber recipient and the empty restored bell result. These are predictions from the code, not observed test output.

**Explicit negatives**

Static tracing found no additional supported fault in these paths:

- Single-person Archive, hand Delete, and promotion to master admin: ending selection, squadron selection, signer, and subject/presser exclusions.
- Immediate Post out versus automatic dated posting: human signature for the former, unsigned notices for the latter.
- Late posting runs: the new Plan line uses the run’s date.
- Unrelated commands waking postings: deferred execution and the saved-person restriction on joining a Post out.
- Repeated posting wakes: completed postings are not told again.
- Restore and Undo post out: overseas-ended Plan is not restored; retaining its ending line follows decision 1.
- Ordinary read/unread Undo and Redo: inverse answers and retained-line exclusions.
- The four ending-line taps: read marking without navigation or a squadron change.
- Master-admin bell switches: storage and display filtering remain separate.

I withdrew the earlier Undo candidate involving a later squadron move: I could not establish its required move through the controls in this copy. It is **not** a finding. Code-only routes and the brief’s named exclusions are also excluded.

Rulings: none recorded. Files changed: none. Tests and browser walk: not run.

**Medium — An automatic batch drops a required Plan-ended notice when its reader is archived by another posting in that same batch.**