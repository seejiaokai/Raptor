// @vitest-environment jsdom
/* EVERY RULE OF ONE SAVE IS JUDGED FOR WHOEVER IT LEAVES (the four readers of 22 Dec 26 — the Opus seats' 1 and 3 and the
   security read's F2, both Astra seats the same). ALL AVAIL taken out and the kind changed in one save: only the kind was
   judged for who stays. The rule "ALL AVAIL is never under Unavailable" still saw the ALL AVAIL that very save takes out,
   so the course it had just filed under Unavailable went back onto the Ground Programme, and the Leave War counted the man
   as in (D1372, D1374, D1356). With two men left the window refused the save outright, for an ALL AVAIL nobody had picked. */
import { afterEach, describe, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf, placeOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { warCounts } from '../leavewar/absences'
import { globalUndo } from '../undo'
import { commitInput, draftOf } from './inputedit'
import { setInpEdit } from './pops'

withThird()
afterEach(guardTeardown)
const SAT = '2026-07-18'
const it0 = () => INPUTS[0] as any
const file = (people: string[], type = 'Duty', more: any = {}, oil?: Record<string, number>) =>
  expect(commitInput(null, { ...draftOf({ person: people[0], type, date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), ...more }, people, oil ? { oil } : undefined)).toBe(true)
const fresh = () => { signInAs('saber'); INPUTS.length = 0 }
const stands = (r: any) => [r.acc, r.odGround, placeOf(r), warCounts(r)]

it.each([
  ['allavail', 'CSE'], ['allavail', 'Attach'], ['allavail', 'OD'], ['allavail', 'LL'], ['allavail', 'Other'], ['allavail', 'Personal'], ['allavail', 'Meeting'],
  ['all', 'CSE'], ['all', 'Attach'],
])('%s out and the kind made %s: it stands where one filed so for the man stands', (ph, type) => {
  fresh()
  file([ph, 'rocky'])
  expect(commitInput(it0(), { ...draftOf(it0()), type }, ['rocky'])).toBe(true)
  file(['ammo'], type)
  const his = INPUTS.find((r: any) => idsOf(r)[0] === 'rocky') as any, plain = INPUTS.find((r: any) => idsOf(r)[0] === 'ammo') as any
  expect([idsOf(his), his.type]).toEqual([['rocky'], type])
  expect(stands(his)).toEqual(stands(plain))
})
it('an Other sent under Unavailable as ALL AVAIL comes out: his "Goes to" is kept', () => {
  fresh()
  file(['allavail', 'rocky'], 'Other')
  expect(commitInput(it0(), { ...draftOf(it0()), goes: 'u' }, ['rocky'])).toBe(true)
  expect([idsOf(it0()), it0().acc]).toEqual([['rocky'], 'u'])
})
/* …AND THE MARK "A SCHEDULER MOVED IT" (D1388) is judged so too: never put on his own one-person input */
it.each([['his own, ALL AVAIL out', PID.saber, undefined], ['another man’s', 'rocky', true]] as const)('the course left is %s', (_l, man, mark) => {
  fresh()
  file(['allavail', man])
  expect(commitInput(it0(), { ...draftOf(it0()), type: 'CSE' }, [man])).toBe(true)
  expect([idsOf(it0()), it0().acc, it0().schedPlaced]).toEqual([[man], 'u', mark])
})
it('an Other sent under Unavailable while ALL AVAIL is put IN stays on the programme, moved by nobody', () => {
  fresh()
  file(['rocky'], 'Other')
  expect(commitInput(it0(), { ...draftOf(it0()), goes: 'u' }, ['rocky', 'allavail'])).toBe(true)
  expect([idsOf(it0()), placeOf(it0()), it0().schedPlaced]).toEqual([['rocky', 'allavail'], 'g', undefined])
})
it('a medical made of a shared input cuts the medicals of the man left, never of the one taken out', () => {
  fresh()
  for (const p of ['ammo', 'rocky']) file([p], 'HL', { end: '2026-07-22' })
  file(['ammo', 'rocky'])
  const hl = (p: string) => INPUTS.filter((r: any) => r.type === 'HL' && idsOf(r)[0] === p).map((r: any) => [r.date, r.endDate])
  const was = hl('ammo')
  expect(hl('rocky')).toEqual(was)
  const shared = INPUTS.find((r: any) => r.type === 'Duty') as any
  expect(commitInput(shared, { ...draftOf(shared), type: 'ATT C' }, ['rocky'])).toBe(true)
  expect(hl('ammo')).toEqual(was)
  expect(hl('rocky')).not.toEqual(was)
})
it('a SANS offer handed on is not cut by the SANS date of the man it leaves', () => {
  fresh()
  const P = PEOPLE as any, a = { ...P.rocky }, b = { ...P.ammo }
  try {
    P.rocky.san = true; P.rocky.sanFrom = '2026-07-17'; P.ammo.san = true; delete P.ammo.sanFrom
    file(['rocky'], 'SANS Availability', { sans: { f: true } })
    expect(commitInput(it0(), { ...draftOf(it0()), start: '2026-07-16', end: SAT }, ['ammo'])).toBe(true)
    expect([idsOf(it0()), it0().date, it0().endDate]).toEqual([['ammo'], 'Jul 16', 'Jul 18'])
  } finally { for (const [p, was] of [[P.rocky, a], [P.ammo, b]]) for (const k of ['san', 'sanFrom']) { if (k in was) p[k] = was[k]; else delete p[k] } }
})

describe('by the window’s own buttons: ALL AVAIL pressed out, the kind changed, the ordinary Save', () => {
  const says = () => [idsOf(it0()), it0().type, it0().oil]
  const kind = (v: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: v } }) })
  async function start(people: string[]) {
    fresh()
    file(people, 'Duty', {}, { [SAT]: 1 })
    await app('saber')
    await press($('#topnav a[data-page="inputs"]'))
    await doing(() => setInpEdit(it0()))
  }
  it.each([
    ['CSE', ['allavail', 'rocky']], ['Attach', ['allavail', 'rocky']], ['CSE', ['rocky', 'allavail']],
    ['CSE', ['allavail', 'rocky', 'ammo']], ['Attach', ['rocky', 'allavail', 'ammo']], ['OD', ['allavail', 'rocky', 'ammo']], ['OD', ['rocky', 'ammo', 'allavail']],
  ])('to %s, from %j', async (type, people) => {
    await start(people)
    await press($('[data-ph="allavail"]'))
    await kind(type)
    await press($('#inpEditSave'))
    expect(tid('oilconf'), 'the Yes of whoever stays still stands').toBeNull()
    expect(says()).toEqual([people.filter(p => p !== 'allavail'), type, { [SAT]: 1 }])
    expect([placeOf(it0()), warCounts(it0())], 'under Unavailable, and out on the Leave War').toEqual(['u', true])
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(says()).toEqual([people, 'Duty', { [SAT]: 1 }])
  })
  it('an Other for ALL AVAIL and two men: "Goes to" is offered once ALL AVAIL is out, and is saved', async () => {
    await start(['allavail', 'rocky', 'ammo'])
    await kind('Other')
    expect(tid('inpEdit-goes-u')).toBeNull()
    await press($('[data-ph="allavail"]'))
    await press(tid('inpEdit-goes-u'))
    await press($('#inpEditSave'))
    expect([idsOf(it0()), it0().type, placeOf(it0())]).toEqual([['rocky', 'ammo'], 'Other', 'u'])
  })
  it('ALL AVAIL still picked: refused, nothing saved', async () => {
    await start(['allavail', 'rocky', 'ammo'])
    await press($('[data-pp="ammo"]'))
    await kind('OD')
    await press($('#inpEditSave'))
    expect(says()).toEqual([['allavail', 'rocky', 'ammo'], 'Duty', { [SAT]: 1 }])
  })
})
