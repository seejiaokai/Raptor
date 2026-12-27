Model: Fable 5.2 (claude-fable-5-2). Reader "fable", blind read of U3 fix round 3, on my own copy `D:\rr\s2-223u3f3-fable`.

## Findings — one line each

1. **LOW — Escape on a row opened in the Archived fold, whose man was deleted unseen, still leaves the keyboard on nothing.** Round 3's "never the page body" does not cover the Archived fold's rows. Proven with a failing test (run; both cases fail).

No other claim survived. Nothing in round 3 touches what anyone can see, reach or save; it only moves the keyboard ring.

---

## Finding 1 (LOW) — the Archived fold's row is left out of round 3's rule

**The concrete failure**
- Who: Kestrel (149's admin) on Admin → Users for 149. Another admin of 149 (or a master admin) acts at the same time.
- Set-up: Merlin (149) is archived, so 149 has an Archived fold. In the second case Osprey (149) is archived too.
- Presses: Kestrel opens "▸ Archived", opens Merlin's row (the one with Restore and Delete), keyboard inside the row. The other admin deletes Merlin; Kestrel's screen has not redrawn. Kestrel presses Escape.
- What happens: the row closes, Merlin's row is gone on the redraw, and the keyboard is on the page body (nothing). The next Tab starts from the top of the page.
- What should happen: by round 3's own rule ("never to nothing"; the fix-3 brief's order: his row, else the heading over where he stood, else the search box) — the Archived fold's button where it still stands (other archived men), else the search box.
- Why it matters more than round 3's own tested case: a man can only be deleted once archived, so "deleted unseen" most naturally happens to a row open in the Archived fold. Round 3's test deletes a man whose row was opened on People, which is the rarer road.
- The same gap for a row hidden unseen: an archived man opened while a search has the fold open, then renamed by another admin so the search no longer finds him.
- Ruling: his D2396 (Escape closes the row and the keys go back to the row); the design guide §2 (the opener, or the nearest sensible place when it is gone); round 3's stated aim.

**Cause** — `raptor-port/src/ui/UsersPanel.tsx` line 1943, in `escBackAt`:
`if (at === ARCH_AT) return escRowAt(key)?.querySelector<HTMLElement>('.acc-tap') ?? null`
The Archived fold's row returns before the new chain, so it can still answer "nothing". The comment above it (line 1932, "A row in the Archived fold stays drawn when it closes") is not true for a man deleted or hidden unseen.

**Exact fix**
1. In `escBackAt` (UsersPanel.tsx line 1943) replace the line with:
   `if (at === ARCH_AT) return escRowAt(key)?.querySelector<HTMLElement>('.acc-tap') ?? document.getElementById('accArchToggle') ?? document.getElementById('accFind')`
   (`escRowAt` already falls back to his row anywhere on the page, which covers a man restored unseen — he lands on his People row.)
2. Correct the comment at line 1932: a row in the Archived fold — its own button; gone (deleted or hidden unseen), the Archived fold's button; that gone too, the search box.
3. Add the two tests below to `msq-s2-u3-page.test.tsx` under round 3's block.

I tried step 1 in my copy: both tests below pass, and all 32 tests of `msq-s2-u3-page.test.tsx` still pass. I then put the file back exactly as it was.

**The failing test — `raptor-port/src/ui/zz-fable-1.test.tsx` (whole text; run, 2 of 2 fail on the code as built)**

```tsx
// @vitest-environment jsdom
/* Fable's proof 1 (the read of fix round 3): Escape on a row opened IN THE ARCHIVED FOLD whose man is no longer drawn
   there as it closes, nothing redrawn — deleted by another admin, or hidden. Round 3's "never the page body" leaves the
   Archived fold's rows out (escBackAt returns on `at === ARCH_AT` before the new chain). */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  return { $, press }
}
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
const archRow = (p: ReturnType<typeof panel>, pid: string) => p.$(`#accArchList .acc-row[data-person="${pid}"]`)
const where = () => { const a = document.activeElement as HTMLElement | null; return !a || a === document.body ? 'the page body' : (a.id || a.className) }

describe('Fable 1 — Escape on an Archived-fold row whose man was deleted unseen: the keys never on nothing', () => {
  it('two archived (Merlin, Osprey): Kestrel opens Merlin in the Archived fold; Merlin is deleted with nothing redrawn; Escape — the keys on the Archived fold\'s button, which still stands over Osprey', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull(); reload()
    expect(archivePerson(PID.osprey).bad).toBeNull(); reload()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    await p.press(archRow(p, 'mer9')!.querySelector('.acc-tap'))
    const inRow = archRow(p, 'mer9')!.querySelector<HTMLElement>('.acc-edit button, .acc-edit input')!
    inRow.focus()
    expect(document.activeElement, 'the premise: the keys in the opened row').toBe(inRow)
    expect(deletePerson('mer9'), 'Merlin deleted, nothing redrawn').toBeNull(); reload()
    expect(archRow(p, 'mer9'), 'the premise: the screen still shows him').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(archRow(p, 'mer9'), 'his row gone on the draw that follows').toBeNull()
    expect(p.$('#accArchToggle'), 'the fold still stands (Osprey)').not.toBeNull()
    expect(where()).toBe('accArchToggle')
  })
  it('the only archived man: the same, the Archived fold gone with him — the keys in the search box', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull(); reload()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    await p.press(archRow(p, 'mer9')!.querySelector('.acc-tap'))
    archRow(p, 'mer9')!.querySelector<HTMLElement>('.acc-edit button, .acc-edit input')!.focus()
    expect(deletePerson('mer9')).toBeNull(); reload()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$('#accArchToggle'), 'no Archived fold left').toBeNull()
    expect(where()).toBe('accFind')
  })
})
```

**What it printed** (`npx vitest run src/ui/zz-fable-1.test.tsx`):
- Test 1: `AssertionError: expected 'the page body' to be 'accArchToggle'` (line 47)
- Test 2: `AssertionError: expected 'the page body' to be 'accFind'` (line 60)
- `Tests 2 failed (2)`

---

## Explicit negatives (what I pressed and found sound)

Proven by passing tests in `raptor-port/src/ui/zz-fable-2.test.tsx` (run; 5 of 5 pass):
- Hunter (142's admin, Plan of 149) open on People, then archived unseen by Saber (master admin), while 149 has its own Archived fold: the keyboard goes to the 142 heading, never to 149's Archived button (which does not hold him).
- Ranger (142's member) open under "▾ 142" opened by tap, archived unseen: the keyboard goes to the 142 heading.
- Hunter found by the search and opened on People, his Plan gone unseen: the search keeps 142 open, and the keyboard lands on his row under 142, not on the heading.
- A row closed by Escape, opened again, then closed by a press on Cancel: no stale Escape pulls the keyboard into the search box.
- The keyboard already in the search box when Escape closes a row: it is not taken from there.

By reading the code:
- Round 3's four new tests match what the code does; no fold is opened to keep the ring.
- Escape always closes the row (the close path refuses nothing), so no stale "closing" mark is left to steer a later close.
- The fallback "any row of his still drawn" cannot land on another Admin section: Admin → Squadrons' rows carry no person mark, and the search box and Archived button ids are used only on Admin → Users.
- An open Filter panel still answers Escape first; a sheet over the page still holds it.
- Round 3 changes no save, no refusal, no who-may-see or who-may-edit rule — it reads the page and the man's home only to pick where the ring goes. Nothing for the security questions in the brief arises from this round.

**Words people read (D2441):** round 3 shows no new words, labels, titles or notes, and changes none. Nothing to adjust.

**One note, not a finding (not proven by a test):** for a row opened under another squadron's heading, the code tries that squadron first and the man's home second. If a man were moved between two other squadrons unseen (or into the page's own squadron), the keyboard would land on the old squadron's heading even where his row is now drawn elsewhere. The READ-BRIEF preface words the aim as "his row under his home squadron's heading"; the code comment words it as built. I could not set up a squadron-to-squadron move in a test within this read, so I leave it as a question of intent for the host, not a claim.

Housekeeping: my copy's app code is unchanged; the only files added are `raptor-port/src/ui/zz-fable-1.test.tsx` and `zz-fable-2.test.tsx`. During the fix trial I briefly kept a backup of one file in the PC's temp folder (outside the copy) and deleted it straight after.