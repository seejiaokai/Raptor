// @vitest-environment jsdom
/* THE NEXT-WEEK PREVIEW FOLLOWS A MAN'S CALLSIGN AND CAT (the read by seven of 22 Dec 26 — Astra 1's second report). The
   preview is kept until something its key names moves; the key named neither, so a man renamed, or given another CAT, on
   Quals was drawn as he was until the week was reloaded (D1010: Edit Schedule's preview is the working copy).
   …AND THE SQUADRON IN VIEW (Astra 2's second report): each squadron's stash counts for itself, so with next week left once in
   each the two keys were one, and the page of one showed the other's work. */
import { afterEach, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { enterSquadron, loadWeek } from '../state/store'
import { updatePersonField } from '../state/quals-write'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { peekKey, peekWeekHTML } from './peek'

useMsqWorld()
const edit = HOOKS.editMode
afterEach(() => { HOOKS.editMode = edit })
it.each(['callsign', 'cat'])('his %s changed: the preview is drawn again; nothing changed, it is kept', field => {
  Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true })
  signInAs('saber')
  const id = PID.ranger, p = PEOPLE[id] as any
  loadWeek('20/07/2026')
  schedWrite(SCHED_TYPES.text, () => { (DAYS[0] as any).ground = [{ prog: 'BRIEFING', who: id, str: '0900', end: '1000' }] })
  afterSchedMutate()
  loadWeek('13/07/2026')
  HOOKS.editMode = () => true
  const was = peekWeekHTML(), key = peekKey()
  expect(was).toContain(p.cs)
  expect(peekKey()).toBe(key)
  const op = field === 'callsign' ? { callsign: 'ZzRanger' } : { cat: p.q === 'C' ? 'B' : 'C' }
  expect(updatePersonField(id, op as any)).toBeNull()
  expect(peekWeekHTML()).not.toBe(was)
})
/* …AND HIS SEAT AND HIS PERSONAL MARK, the other two the puck is drawn from (peekPuck). Written on the man himself: no page
   changes either today, they come with his record */
it.each(['seat', 'pers'])('his %s changed: the preview is drawn again', field => {
  Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true })
  signInAs('saber')
  const id = PID.ranger, p = PEOPLE[id] as any, was = p[field]
  loadWeek('20/07/2026')
  schedWrite(SCHED_TYPES.text, () => { (DAYS[0] as any).ground = [{ prog: 'BRIEFING', who: id, str: '0900', end: '1000' }] })
  afterSchedMutate()
  loadWeek('13/07/2026')
  HOOKS.editMode = () => true
  const html = peekWeekHTML(), key = peekKey()
  expect(html).toContain(p.cs)
  try {
    p[field] = field === 'seat' ? 'RCP' : !was
    expect.soft(peekKey()).not.toBe(key)
    expect(peekWeekHTML()).not.toBe(html)
  } finally { p[field] = was }
})
it.each([['u142', 'u149'], ['u149', 'u142']])('next week left once in each squadron: from %s to %s, the preview is the squadron’s own', (from, to) => {
  Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true })
  signInAs('saber')
  const own = { u142: [PID.saber, 'HOMEWORK'], u149: [PID.osprey, 'AWAYWORK'] } as Record<string, [string, string]>
  for (const u of [to, from]) {
    enterSquadron(u)
    loadWeek('10/08/2026')
    schedWrite(SCHED_TYPES.text, () => { (DAYS[0] as any).ground = [{ prog: own[u]![1], who: own[u]![0], str: '0900', end: '1000' }] })
    afterSchedMutate()
    loadWeek('03/08/2026')
  }
  const has = () => ['HOMEWORK', 'AWAYWORK'].filter(x => peekWeekHTML().includes(x))
  expect(has()).toEqual([own[from]![1]])
  enterSquadron(to)
  expect(has()).toEqual([own[to]![1]])
})
