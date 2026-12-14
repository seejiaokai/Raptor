Model: Fable 5.2 (claude-fable-5-2). Reader "fable", blind read of U3 fix round 4, on the copy `D:\rr\s2-223u3f4-fable` only.

## Findings — one line each

- **F1 — LOW.** After Escape, the keys can land on another squadron's heading ("▸ 142 · 60 people") for a man that group no longer holds (a Plan holder archived, or archived and deleted, unseen). This is the other-squadron twin of round 3's R4-2, which round 4 fixed for the Archived fold only. Keyboard only: nothing is written, nothing new is seen, and the keys are never on nothing.

No other claim survived. The round's main promise — never the page body — held on every road I tried.

## F1 in full

**The failure.** Kestrel (149's admin) is on 149's Admin → Users, the 142 heading folded. He opens Hunter (142's admin, Plan of 149) on People, with the keys inside the opened row. Saber (master admin, home 142) archives Hunter — or archives and deletes him — and nothing is redrawn on Kestrel's screen. Kestrel presses Escape.
- What happens: the row closes, Hunter leaves the page entirely (no row of his anywhere), and the keys land on "▸ 142 · 60 people". That group holds live men only and does not hold Hunter.
- What should happen: the search box. The function's own comment calls step 2 "where he stands today", and an archived or deleted man stands under no heading. Round 4's R4-2 rule is "only for a man that fold holds"; its own test sends a deleted Osprey to the search box, "never on the Archived fold, which does not hold him". 149's page has no Archived fold for 142's men (R6), so the next candidate is the search box.
- Rulings: design guide §2 as the function cites it (the opener, or the nearest sensible place); the brief's step (2) "where he stands today"; D2404 (one rule, not a road-by-road patch).
- Why only low: Enter on that heading opens 142's live men, which Kestrel may open anyway. No access question arises, and the heading is at least his old squadron.

**Cause.** `raptor-port/src/ui/UsersPanel.tsx`, `escBackAt`, line 1957:
`const order = [...place, ...under(homeOn(pid, todayIso())), who, ...(archHoldsHim ? [ARCH_HEAD] : []), '#accFind']`
`under(home)` always adds the home group's heading. `homeOn` still answers 142 for an archived or deleted man, but the fold's rows are live men only (`userslist-model.ts`, `listable` and `!archived`). Step 4 got an "it holds him" guard in round 4; step 2 did not.

**Fix, step by step.**
1. In `escBackAt`, after `man = P(pid)` (line 1953), add: `const live = !!man && !man.archived && !man.deleted`.
2. On line 1957 replace `...under(homeOn(pid, todayIso()))` with `...(live ? under(homeOn(pid, todayIso())) : [])`.
3. Leave step 1 (`place`) as it is: a row opened under a heading keeps that heading, because he was working there (rounds 2 and 4's rule).
4. In the comment's step 2, add "only for a man a group can hold: not archived, not deleted".
5. Add the test below to `msq-s2-u3-page.test.tsx`. Rounds 2–4's own tests should stay green: in each, the man is live when step 2 is reached, or his home is the page's own squadron, which has no heading.

**The failing test** — `raptor-port/src/ui/zz-fable-3.test.tsx`, run by itself. Both cases fail as built: `AssertionError: expected <button class="abtn" …> to be <input id="accFind" …>`, at the last line. The keys were on `u142 "▸ 142 · 60 people"` in both. Whole text:

```tsx
// @vitest-environment jsdom
/* Fable's proof 3 on fix round 4 — step 2 ("where he stands today") must not name a heading whose group does not hold
   the man: the twin, on the other squadrons' side, of R4-2 (the Archived fold's button only for a man it holds) */
import { describe, it, expect, afterEach } from 'vitest'
import { appendFileSync } from 'node:fs'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs, PID, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { usersListOf } from './userslist-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const say = (...a: unknown[]) => appendFileSync('zz-fable-say.txt', a.join(' ') + String.fromCharCode(10))

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
/* as another person, through the real door, the signed-in session put back — nothing redrawn (msq-s2-rejudge10's own) */
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
function Live() { useVersion(); return <UsersPanel shown /> }
const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }

describe('Fable 1 — Escape on a People row whose man (another squadron\'s Plan holder) no group holds any more: never his old squadron\'s heading', () => {
  for (const gone of ['archived', 'archived and deleted'] as const) {
    it(`Kestrel opens Hunter (142's, Plan of 149) on People, the keys in the row; Saber has him ${gone} with nothing redrawn; Escape: closed, no row of his, the keys in the search box — not on the 142 heading, whose group does not hold him`, async () => {
      signInAs('kestrel')
      const page = render(<Live />)
      const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
      const own = () => $(`[data-testid="acc-groups"] .acc-row[data-person="${PID.hunter}"]`)
      await act(async () => { fireEvent.click(own()!.querySelector('.acc-tap')!) })
      const c = [...own()!.querySelectorAll<HTMLButtonElement>('.acc-edit button')].find(x => !x.disabled)!
      c.focus(); expect(document.activeElement, 'the premise: the keys in the opened row').toBe(c)
      expect(as('saber', () => archivePerson(PID.hunter)).bad, 'Hunter archived').toBeNull(); reload()
      if (gone !== 'archived') { expect(as('saber', () => deletePerson(PID.hunter)), '…and deleted').toBeNull(); reload() }
      expect(own(), 'the premise: the screen still shows him on People').not.toBeNull()
      await esc()
      expect($('.acc-edit')).toBeNull()
      expect($(`.acc-row[data-person="${PID.hunter}"]`), 'no row of his anywhere on the page').toBeNull()
      expect(usersListOf('u142', todayIso(), '').own, 'the 142 group does not hold him').not.toContain(PID.hunter)
      const a = document.activeElement as HTMLElement
      say('F1', gone, '- keys on:', a === document.body ? 'NOTHING' : (a.id || a.dataset.fold), '"' + a.textContent + '"')
      expect(a).toBe($('#accFind'))
    })
  }
})
```

## The builder's two choices — judged, both accepted

- **Moved between two other squadrons unseen: the old heading before his row where he now stands.** Accepted: the keys stay where he was working, as the group rule of round 2 has it. The like case I ran: the page's own man moved to 142 as the day rolls, opened on People, lands on the folded "▸ 142 · 62 people", his home today.
- **An Archived-fold row whose man is restored unseen: the fold's button while it stands over other men.** Accepted. Ran it: the keys land on "▾ Archived · 1", directly over where he was, with the restored man now on People. With the fold gone, they land on his People row. The same holds when the search opened the fold: "▸ Archived · 1".

## Explicit negatives (each run in `zz-fable-1.test.tsx`, or read in the code)

- **Never nothing.** All seven probes ended with the keys on a drawn control, including: an archived row in a search-opened fold deleted unseen (keys on "▸ Archived · 1"), and Ranger opened under a search-opened 142 with his View taken unseen (keys back on his own row there).
- **Escape with nothing changed** puts the keys back on the very row closed, in all three places (People, a group, the Archived fold).
- **The search box is always there to be last.** It is drawn on every state of the page, never disabled, and no style hides it or the three kinds of heading on a phone or a desktop.
- **No candidate that exists but cannot take the keys.** A row's button is switched off only on the signed-in person's own row, which can never be the open row.
- **The row selector cannot reach outside Users.** Admin → Squadrons shares the row class but carries no person id; Quals and the Leave War use other markup.
- **Escape always closes.** The close always lets the row go, so the "which row was closing" note cannot go stale and pull the keys later.
- **Step 4's guard matches the fold.** The Archived fold and "of the page's own squadron" are both read from the man's home that day, so they agree.
- **Round 4's and rounds 2–3's own tests pass** ("fix round" in `msq-s2-u3-page.test.tsx`: 18 passed).
- **Access (the brief's "press hardest").** Round 4 writes nothing, opens no fold, shows nothing new, and can only move the keys onto a control already drawn for this admin. No road to another squadron's men or sign-ins is added. F1's heading is one he may press anyway.
- **Words (D2441).** Round 4 can show no sentence, tooltip or label that was not already there; nothing to adjust.

## Not findings, noted only

- **Opening a row from the keyboard** leaves the keys on nothing in the test page (the row is drawn afresh as it opens). That is older than U3 (the same line is on the removed side of `READ-U3.patch`), and I did not check it in a real browser.
- **A Filter tick the man stops passing as he is archived unseen** could put the keys on an Archived button whose open list would not show him. Not run; it is his own squadron's fold, so harmless.

## Files

- `D:\rr\s2-223u3f4-fable\raptor-port\src\ui\zz-fable-3.test.tsx` — F1's proof, fails as built (2 of 2).
- `D:\rr\s2-223u3f4-fable\raptor-port\src\ui\zz-fable-1.test.tsx` — seven probes, all pass (the negatives).
- `D:\rr\s2-223u3f4-fable\raptor-port\src\ui\zz-fable-2.test.tsx` — the first sighting of F1, passes (it only reports where the keys land).
- The probes write their landing lines to `raptor-port/zz-fable-say.txt` when run; I deleted my copy.