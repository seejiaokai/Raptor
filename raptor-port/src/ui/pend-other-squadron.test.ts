// @vitest-environment jsdom
/* "TO GO OUT", AND LEAVE OF A MAN WHO IS ANOTHER SQUADRON'S ON THAT DAY NOW (24 Dec 26; D2194, D4432). 142 publishes Fri 17 Jul with
   Ranger's leave on it; his move to 149 from the 16th is saved after. The list looked the leave up by its id alone: it read "changed", was a
   button to a row 142's schedule no longer draws, and told 142 what 149's admin typed of it since.
   (The words are the new count's since the day count's join, 27 Dec 26 — the approved pictures, D4295, D4345: "no longer on this day" in
   place of "moved off this day", and a changed remark led by "Remarks".) */
import { afterEach, expect, it } from 'vitest'
import { moveMan, signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { INPUTS, inputsOn } from '../engine/inputs'
import { dayApproved, dayPendingItems, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitInput, draftOf } from '../ui/inputedit'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'
import { commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'

withThird()
const RANGER = 'bane', FRI = 4
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
afterEach(() => { stashClear() })
/* 142's "To go out" of the Friday: each line's words, and whether it is a button */
const list = () => {
  look('hunter', 'u142')
  const box = document.createElement('div')
  box.innerHTML = pendListHTML(FRI)
  return [...box.querySelectorAll('.pl-item')].map(e => [e.querySelector('.pl-where')?.textContent, e.querySelector('.pl-chg')?.textContent ?? '', e.tagName === 'BUTTON' || !!pendKeysFor(e as HTMLElement)])
}
/* 142's Friday emptied of all but its inputs, and published */
const published = () => {
  look('saber', 'u142')
  commitSchedVoid('test.empty', () => { Object.assign(DAYS[FRI] as any, { waves: [], dutywaves: [], sims: {}, ground: [], allhands: [] }) })
  const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
  commitSetDayApproved(FRI, true)
  expect([dayApproved(FRI), list()], 'the premise: published, and nothing waits').toEqual([true, []])
  look('saber', 'u142')
}

it('D2194, D4432: leave of the 17th on 142’s published 17th, his move to 149 saved after: the line says it is no longer on the day, is no button, and never reads what 149 types of it', () => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'LL', date: 'Jul 17', people: [{ p: RANGER }], remarks: 'Trip' } as any) })).toBe(true)
  published()
  signInAs('saber'); expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  look('hunter', 'u142')
  expect([dayPendingItems(FRI).length, inputsOn((DAYS[FRI] as any).dt).some((x: any) => x.iid === 'own')], 'the premise: one change waits, and 142’s Friday no longer draws the leave').toEqual([1, false])
  expect(list()).toEqual([['Ranger · LL', 'no longer on this day', false]])
  signInAs('kestrel'); enterSquadron('u149')
  expect(commitInput(own(), { ...draftOf(own()), remarks: 'Knee' } as any, [RANGER])).toBe(true)
  expect(list()).toEqual([['Ranger · LL', 'no longer on this day', false]])
})

/* AN INPUT THAT NAMES NOBODY OF ANY SQUADRON READS AS IT DID: ALL AVAIL and ALL (by its filer's squadron, or the squadron it was stamped with), and
   a name the roster does not have. Each stands on 142's published Friday, and is re-worded there since */
it.each<[string, object]>([
  ['ALL AVAIL, filed by Hunter', { type: 'Meeting', people: [{ p: 'allavail', by: 'prowler', at: 1 }] }],
  ['ALL, stamped with 142', { type: 'Meeting', u: 'u142', people: [{ p: 'all', by: 'prowler', at: 1 }] }],
  ['ALL AVAIL, by nobody (a seed)', { type: 'Meeting', people: [{ p: 'allavail' }] }],
  ['a name the roster does not have', { type: 'LL', people: [{ p: 'Visitor' }] }],
])('an input of %s on 142’s published day, re-worded since: the line says the words, and is a button to it', (_who, x) => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', date: 'Jul 17', remarks: 'Trip', ...x } as any) })).toBe(true)
  published()
  expect(writeInputs(() => { own().remarks = 'Knee' })).toBe(true)
  const [line, ...more] = list()
  expect(more, 'one line').toEqual([])
  expect([String(line![1]).replaceAll(' till 17 Jul', ''), line![2]]).toEqual(['Remarks · “Trip” → “Knee”', true])
})
