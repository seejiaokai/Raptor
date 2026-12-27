/* WHO AN OPEN INPUT WINDOW IS FOR ONCE ITS RECORD'S PEOPLE CHANGE BEHIND IT, rule by rule (22 Dec 26 — the plan
   docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-4.md, its correction C1; the window's own tests:
   msq-input-window-people.test.tsx). Seen: the people as the window last saw them; live: as they stand; mine: as he has
   them; over: whom a pick already in dispute was made over. */
import { expect, it } from 'vitest'
import { followPeople } from './peoplepick-model'

const L = (s: string) => [...s]
type Case = [why: string, seen: string, live: string, mine: string, over: string | null, typed: boolean, people: string, disputed: boolean]
it.each<Case>([
  ['he made no pick: theirs', 'H', 'C', 'H', null, false, 'C', false],
  ['…with a remark typed as well', 'H', 'C', 'H', null, true, 'C', false],
  ['…out and back, in another order', 'HC', 'CS', 'CH', null, false, 'CS', false],
  ['his pick is what they made it: theirs, in the record’s order', 'H', 'CA', 'AC', null, false, 'CA', false],
  ['one man each way: his, in dispute', 'H', 'C', 'A', null, false, 'A', true],
  ['a man added behind it joins his', 'H', 'HC', 'HA', null, false, 'HAC', false],
  ['…and joins the one man he picked', 'H', 'HC', 'A', null, false, 'AC', false],
  ['a man taken off behind it leaves his', 'HC', 'H', 'HCS', null, false, 'HS', false],
  ['his whole pick taken off, nothing else unsaved: theirs', 'HC', 'H', 'C', null, false, 'H', false],
  ['…with something else unsaved: his, in dispute', 'HC', 'H', 'C', null, true, 'C', true],
  ['in dispute, and changed again: his stay whole', 'C', 'S', 'A', 'H', false, 'A', true],
  ['…an addition is not mixed in', 'C', 'CT', 'A', 'H', false, 'A', true],
  ['…two of his picked by then, one of them taken off behind it: whole', 'CS', 'C', 'AS', 'H', false, 'AS', true],
  ['…back to whom his pick was made over: his, settled', 'C', 'H', 'A', 'H', false, 'A', false],
  ['…come to the very people he picked: settled', 'C', 'A', 'A', 'H', false, 'A', false],
])('%s', (_why, seen, live, mine, over, typed, people, disputed) => {
  expect(followPeople(L(seen), L(live), L(mine), over == null ? null : L(over), typed)).toEqual({ people: L(people), disputed })
})
