# U5 read — a fresh blind Opus 5.5 (exported copy D:/cx/u5r-opus of 3b90152d3; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5), checked from my environment. I worked only in D:/cx/u5r-opus and never opened HANDOFF.md. No handoff block was pasted into my context. I changed no repo file: the only files I wrote are the two proof tests below, both inside my copy.

# Report: fresh, blind Opus read of U5 (S2), copy at 3b90152d3

## Findings

### F1 (low): Admin → Squadrons' count no longer matches Admin → Users' "People · n"
- **What goes wrong.** Once anyone stands under Outgoing or Incoming, the two pages disagree. Admin → Squadrons shows "149 · Home base · 10 people" while 149's Admin → Users shows "People · 9".
- **Why it is a finding.** Two places say these are the same number:
  - the contract, `docs/ui-contracts.md` lines 272–277: "the count Users' "People · N" reads, `ui/userslist-model.ts`";
  - the head of `src/ui/squadrons-model.ts` (lines 4–5): "so the two never disagree".
- **Cause.**
  - `src/ui/usersfilter-model.ts` lines 308 and 318: People's count is now `l.count - movers.size` (D3081).
  - `src/ui/squadrons-model.ts` line 37 still reads `usersListOf(u.id, iso, '').count`, the whole live count.
  - The Squadrons count does agree with the other squadrons' fold headings ("149 · 10 people", whole by D7). Only the claim that it matches People is now false.
- **Proof.** `src/ui/zz-opus-proof-1.test.ts`, ran alone, fails:
  ```ts
  // @vitest-environment jsdom
  import { it, expect } from 'vitest'
  import { withThird, signInAs } from '../test-support/msq-world'
  import { usersView, NO_FILTER } from './usersfilter-model'
  import { accountsLoad } from '../state/accounts'
  import { unitsLoad, todayIso } from '../state/units'
  import { postOut } from '../leavewar/sync'
  import { notify } from '../state/store'
  import { squadronRows } from './squadrons-model'
  withThird()
  it('Kestrel posts Raven out from 4 Jan: Admin → Users reads "People · 9" while Admin → Squadrons still reads "10 people" for 149', () => {
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out overseas from 4 Jan').toBe(true)
    unitsLoad(); accountsLoad(); signInAs('kestrel'); notify()
    const users = usersView('u149', todayIso(), '', NO_FILTER).people
    const sq = squadronRows(todayIso()).find(r => r.id === 'u149')!.sub
    expect(sq).toBe(`Home base · ${users} people`)
  })
  ```
  Output: `AssertionError: expected 'Home base · 10 people' to be 'Home base · 9 people'` (1 failed).
- **Fix.** I recommend option (a).
  - **(a)** Keep Squadrons whole, so it matches the fold headings and the count of everyone still on the squadron until his date:
    1. Rewrite the contract line to say Squadrons shows the squadron's whole live count, the same as other pages' fold headings ("149 · 10 people"). People leaves out the men under Outgoing and Incoming (D3081).
    2. Fix the head comment of `squadrons-model.ts` to say the same.
    3. Add a pin test like the one above, asserting 10 vs 9.
  - **(b)** Read People's count instead: have `squadronRows` use `usersView(u.id, iso, '', NO_FILTER).people`. This makes it disagree with the fold headings.
  - Either way it is a reading of D3081's "People's count leaves him out", so tell him which one was taken.

### F2 (low; a note on wording, not a break of a ruling): "Nobody matches." with nothing searched and nothing ticked
- **What goes wrong.** A squadron where every man is coming or going (for example Mako, 150's only man, posting himself out) draws "People · 0", its column heads and "Nobody matches.". No search is typed and the Filter has no tick.
- **Why.** That line is for a tick that empties People (D3094; D3085 says "as People does"). Before U5 it could only appear with no tick for a squadron with nobody live today. D3081 adds this second road: a squadron that is running down, or one filled by "+ Add a person" with later post-in dates.
- **Cause.** `src/ui/UsersPanel.tsx` line 2468: `peopleEmpty = people0.shows && people0.rows.length === 0` does not ask whether a tick is on.
- **Proof.** `src/ui/zz-opus-proof-2.test.tsx`, ran alone, fails:
  ```tsx
  // @vitest-environment jsdom
  import { it, expect, afterEach } from 'vitest'
  import { act, cleanup, render } from '@testing-library/react'
  import { withThird, signInAs, PID } from '../test-support/msq-world'
  import { UsersPanel } from './UsersPanel'
  import { useVersion } from './useStore'
  import { accountsLoad } from '../state/accounts'
  import { unitsLoad } from '../state/units'
  import { postOut } from '../leavewar/sync'
  import { notify } from '../state/store'
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  withThird()
  afterEach(() => cleanup())
  function Live() { useVersion(); return <UsersPanel shown /> }
  it('Mako (150\'s only man, its admin) posts himself out from 4 Jan: no search, no tick — yet People reads "Nobody matches."', async () => {
    signInAs('mako')
    expect(postOut(PID.mako, '2027-01-04', 'none'), 'setup: Mako out from 4 Jan, no outcome').toBe(true)
    unitsLoad(); accountsLoad(); signInAs('mako'); notify()
    let page!: ReturnType<typeof render>
    await act(async () => { page = render(<Live />) })
    const $ = (s: string) => page.container.querySelector(s)
    expect([$('.od-head .adm-sub')?.textContent, $('[data-group="outgoing"]')?.textContent, ($('#accFind') as HTMLInputElement).value, $('#accFilter')?.textContent])
      .toEqual(['People · 0', '▾ Outgoing · 1', '', 'Filter'])
    expect($('#accList #accNoMatch')?.textContent ?? null).toBeNull()
  })
  ```
  Output: the first assertion passes ("People · 0", "▾ Outgoing · 1", empty search, plain "Filter"). The second fails with `AssertionError: expected 'Nobody matches.' to be null` (1 failed).
- **Fix.**
  1. Draw People's in-list "Nobody matches." only when a tick is on: `peopleEmpty = people0.shows && people0.rows.length === 0 && filterCount(filt) > 0`.
  2. What People shows when it is empty with no tick (nothing, or a grey line in words of his) is new wording. Draw it and put it to him first (D1625). Until then, leaving the column heads with no line is the least change.

No other fault was confirmed: everything else I tried held, either in an exploratory run or in the existing pins.

## Looked at and found sound
- **The one posting reader.** `postingAheadOf` and `postingPendingTag` in `leavewar/sync.ts` read the same record by the same rules as before. Post-in is read first; a posting whose date has come, or is held on it (D306), is "not to come". The ApprovalsPage tag is unchanged.
  - I checked it end to end for: Kestrel's own postings; a man posted out overseas, archived at midnight, then restored with a later post-in (he lands under Incoming with "posting in 21 Jul"); and Saber, a master admin with 142's war loaded, on 149's page adding Nova with a later post-in and posting Osprey out (Incoming and Outgoing right, through the stored war).
- **One place, never two or none.**
  - A man coming or going is left out of People's rows, its count and "Showing n of m", read from the same men through the same reader.
  - Outgoing and Incoming hold the page's own men only.
  - A Plan holder whose home can't be read stays on People (D6).
  - While searching, the block's drawn rows are taken out of the home fold's rows with the same ticks. The fold's count stays whole and it hides when it has no match left.
  - With no search a man stands in the block and in his home fold, as ruled (N4).
- **The block** (`blockOf`):
  - Named rows are Plan holders plus other squadrons' master admins; View holders go to "View only".
  - Archived, deleted and placeholder men are excluded; suspended holders stay.
  - Matched by callsign only.
  - The heading counts named plus "View only", whole. The empty line and the tick-emptied "Nobody matches." (its own class, never a second one with the page's id) are right; "View only" stays and opens to nothing.
- **The page's order and rules.** Top row, Waiting, rule A, People, Archived, Outgoing, Incoming, the block with "View only", rule B, then the folds. No two rules in a row. The page's single "Nobody matches." counts all four groups.
- **The folds** (`foldIsOpen`, `placesOf`): the defaults are right; a heading he folded opens on a match and folds back on clearing (D3086); his press during a search wins; a row held in "View only" holds the block open. Pressing the block over a row held in "View only" closes the row (E9h).
- **One opened row a page** (`openPlace`): People, then Outgoing, Incoming, the block, "View only", then the folds. The place he pressed is kept while it still holds him. D3084's follow into the block while searching, and back on clearing, works.
- **The guard's block fact (R8a).** I traced each unseen change: Plan to View, Plan ended, View ended, View or Plan given, a posting set or undone. Each changes the open row's place, its People standing or its block standing, so a press is refused through the one path.
  - The line press now closes with the note through the same path.
  - A Plan holder made master admin unseen (still "named") is caught by the existing check that a pick can no longer be sent.
  - The search is his own act, so a man moving into the block while searching is never read as "left the list".
- **The landing (R9).** It opens his place, the block with "View only" for a View holder, Outgoing or Incoming; the ring is placed by the same place reader.
- **Escape.** It finds and returns to the right list or heading for all four groups.
- **The first line's gap.** The CSS covers People, Archived, the group piece and the first squadron fold. The empty People list is drawn as truly empty, so the `:empty` rule works.
- **What another squadron's admin sees.** Outgoing and Incoming hold only the page's own men. Block rows are short rows with no account id and no sign-in, and the block is never matched by sign-in.

## Could not check
- Real-browser layout, the phone width and the e2e specs (out of scope; I ran no browser).
- KR's counts, the left column's jumps (U6), and Transfer between squadrons (C5), as the brief excludes them.
- Whether two accounts can ever share one person (that would let `blockOf` put a man in both named and "View only"). I did not confirm it can happen.
- A test-only note: the `LISTS` helper in the re-pointed tests covers People, the block and the folds, not `acc-outgoing` or `acc-incoming`. An "is his row anywhere on the page" check in those tests would miss those two groups. This is not a product fault.

Files: `D:/cx/u5r-opus/raptor-port/src/ui/zz-opus-proof-1.test.ts`, `D:/cx/u5r-opus/raptor-port/src/ui/zz-opus-proof-2.test.tsx`
