GPT-6 Astra (`gpt-6-astra`).

One P2 finding in the first-save guard. No additional round-4 finding in the jumps. The proof below was **not run**: this read-only environment prevents Vitest from creating its temporary working folder.

This read concerns the supplied copy of `24fcb9a9b`, limited to the named round-4 changes. I consulted no other reader’s report, walk report or outside project history. No files changed.

**P2 — Undo of an unrelated first save still falsely rejects another man’s Save.**

On the demo’s first opening:

1. Kestrel opens Hunter’s short row on 149 and picks View.
2. Saber changes **Osprey’s** sign-in. This first save also writes unchanged copies of the seeded sign-ins.
3. Saber undoes his change.
4. Hunter’s sign-in and rights remain unchanged throughout, but Kestrel’s Save is refused with the “row changed while it was open” note.

The same incorrect count reaches the full row’s check, where it can close the row and discard typing. It also affects a row opened **after** the first save but before its Undo.

This is within scope: it starts with the app’s untouched demo state, and the Undo belongs to another admin. It does not depend on old saved data or the excluded question about an admin’s own Undo.

The cause is [the comparison at line 132](/D:/cx/u6r4-astra/raptor-port/src/ui/useraccess-model.ts:132). Round 4 gives an absent **before** image the opening account’s facts, correctly ignoring its first unchanged write. An absent **after** image still means “no account” to this comparison.

Undo removes all the account rows created by that first save. The actual [account loader](/D:/cx/u6r4-astra/raptor-port/src/state/accounts.ts:307) then returns the seeded sign-ins again. Hunter never disappears from the app; only his stored copy disappears. The counter nevertheless records Hunter → nothing.

The Undo path explicitly supports this return to the seeded list in [its account handling](/D:/cx/u6r4-astra/raptor-port/src/state/undo-wire.ts:435). The incorrect result is consumed by [the full-row check](/D:/cx/u6r4-astra/raptor-port/src/ui/UsersPanel.tsx:711) and [the short-row Save](/D:/cx/u6r4-astra/raptor-port/src/ui/UsersPanel.tsx:905).

The fix should:

1. Preserve complete command boundaries when counting account changes.
2. Compare the effective accounts before and after each command, applying the loader’s rule that **no stored account rows means the seeded list**.
3. Keep counting every genuine change, even when a later command reverses it.
4. Keep genuine account removal detectable when other stored accounts remain. Simply replacing every absent after-image with a seed would introduce a different hole.

The existing account-loading and restore helpers should supply that interpretation, rather than another independent account rule.

**Proof file, ready to run:** `src/ui/zz-astra-proof-1.test.ts`

```ts
// @vitest-environment jsdom
import { it, expect } from 'vitest'
import {
  useMsqWorld, signInAs, mem, PID, ACCT, SIGN,
} from '../test-support/msq-world'
import {
  accountById, accountsLoad, updateAccount,
  signIn, sessionFor, ACCOUNT_PFX,
} from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad } from '../state/units'
import { commandStream } from '../command'
import { globalUndo } from '../undo/timeline'
import { accessMark, accessChangedSince } from './useraccess-model'

// The untouched demo fixture: no sign-ins have been saved.
// Adding the third squadron would first save the sign-ins.
useMsqWorld()

const reload = () => { unitsLoad(); accountsLoad() }

const storedAccounts = () =>
  Object.keys(mem).filter(k =>
    /(^|[^a-z])account:/.test(k) && mem[k] !== 'null'
  )

function asSaber<T>(fn: () => T): T {
  const oldSession = SESSION, oldMe = ME
  const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
  if (!s) throw new Error('Saber could not sign in')
  setSession(s)
  setMe(s.pid)
  try {
    return fn()
  } finally {
    setSession(oldSession)
    setMe(oldMe)
  }
}

it.each(['before first save', 'after first save'] as const)(
  'Undo of Osprey’s first sign-in save leaves Hunter unchanged: opened %s',
  opened => {
    signInAs('kestrel')
    expect(storedAccounts(), 'untouched demo sign-ins').toEqual([])

    const hunter = JSON.stringify(accountById(ACCT.hunter))
    let mark = accessMark(PID.hunter)
    const start = commandStream().length

    expect(asSaber(() =>
      updateAccount(ACCT.osprey, { name: 'osprey.other@mail' })
    )).toBeNull()
    reload()

    expect(
      commandStream().slice(start).flatMap(e => e.changes).some(c =>
        c.collection === 'settings'
        && c.id === ACCOUNT_PFX + ACCT.hunter
        && c.before == null
        && c.after != null
      ),
      'the first save also wrote Hunter’s unchanged sign-in',
    ).toBe(true)
    expect(JSON.stringify(accountById(ACCT.hunter))).toBe(hunter)

    if (opened === 'after first save') mark = accessMark(PID.hunter)
    expect(accessChangedSince(PID.hunter, mark)).toBe(false)

    const undoStart = commandStream().length
    const undone = asSaber(() => globalUndo())
    expect(undone.ok, JSON.stringify(undone)).toBe(true)
    reload()

    expect(storedAccounts(), 'Undo returns to the seeded list').toEqual([])
    expect(
      commandStream().slice(undoStart).flatMap(e => e.changes).some(c =>
        c.collection === 'settings'
        && c.id === ACCOUNT_PFX + ACCT.hunter
        && c.before != null
        && c.after == null
      ),
      'Undo removed Hunter’s stored copy',
    ).toBe(true)
    expect(
      JSON.stringify(accountById(ACCT.hunter)),
      'Hunter’s actual sign-in never changed',
    ).toBe(hunter)

    expect(
      accessChangedSince(PID.hunter, mark),
      'Kestrel’s Save must not be refused for Osprey’s change',
    ).toBe(false)
  },
)
```

Run from `raptor-port`:

```powershell
npx.cmd vitest run src/ui/zz-astra-proof-1.test.ts
```

Expected failure from the source trace: the final assertion receives `true`, expecting `false`. **That is a prediction, not executed test output.**

**What I checked and found sound**

These are source-review conclusions, not test passes.

| Area | Checks and result |
|---|---|
| First sign-in save | An unchanged seeded sign-in’s first write is ignored. An actual first rename, role/status change or newly created sign-in still counts. |
| Changes put back | A real change remains counted after its reversal; the new baseline does not reduce the guard to comparing only the opening and final values. |
| Guard consumers | Traced full/archived-row checking and short-row Save, including short rows in squadron folds, “From other squadrons” and “View only”. They use the shared count; no missing round-4 caller found. |
| Input belonging to a run | A newer jump or landing starts without the previous run’s noted wheel, key or finger input. The desktop and phone paths use the same rule. |
| Heading with nowhere to go | The stopping-line and page-end checks allow rest at 120 ms, followed by the white mark. A later scroll can then end the hold. |
| Delayed movement | A heading with somewhere to go waits for movement and rest, subject to the existing 1.5-second allowance. Reviewed the changed tests for delayed first movement, upward travel and newer presses replacing older work. |
| Keyboard and cancellation | No round-4 regression found in keyboard focus placement, pointer presses, replacement of old white marks, or leaving Users. |

The highest-priority scenarios were the untouched store’s first write and its reversal, followed by input carried between consecutive jumps, then stationary and delayed runs. The missing reversal case produced the finding above.

**Checks and limits**

Both existing unit files were attempted individually:

- `msq-s2-u6-d3101.test.tsx`
- `msq-s2-u6-page.test.tsx`

Vitest started, then stopped with a permission error creating its temporary client folder. **Zero tests executed.** The new proof was neither written nor run.

I read the relevant browser test but did not run it or walk a browser. Actual scrolling, rounding and phone behaviour remain unverified here. With no Git history or patch available, I could not mechanically verify the requested commit range.

The expressly excluded product questions and filed bell-landing allowance are not findings.

**Tidiness note — changed lines only**

- New responsibility in an already busy file: no separate concern requiring a move found.
- Feature-specific branch in a shared flow: none added by these changes.
- Existing helper duplicated: account loading and Undo already interpret the seeded-account fallback. The change counter needs that same interpretation; this relates directly to the finding.

Rulings: none this session.