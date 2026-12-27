// @vitest-environment jsdom
/* THE ANSWER THAT STANDS, GIVEN AGAIN, CHANGES NOTHING (the read by seven of 22 Dec 26 — Astra 1's finding 5). The desktop
   List's "OIL" and the input's own window stamped "changed by" and took an Undo step of their own for it, so his next
   Undo put back a time nobody sees and not his last real change. A shared input's save already held to this
   (ui/inputedit.tsx commitInput), as does a window saved as it stands. */
import { afterEach, describe, expect, it } from 'vitest'
import { PID, on, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { ELOG } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { VCONF, rulesSave } from '../engine/rules'
import { signInAs } from '../test-support/msq-world'
import { setInpView } from '../state/view'
import { globalUndo } from '../undo'
import { commitInput, draftOf, mergeOil, oilStands, setInpField } from './inputedit'
import { INPEDIT, setInpEdit } from './pops'

withThird()
afterEach(guardTeardown)
const SAT = '2026-07-18'
const row = () => INPUTS.find((x: any) => x.title === 'Trip') as any
async function start(oil: Record<string, number>) {
  await app('saber')
  await press($('#topnav a[data-page="inputs"]'))
  await doing(() => {
    INPUTS.length = 0
    expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [PID.saber], { oil })).toBe(true)
    setInpView('table')
  })
  const at = row().modAt
  on(15, 14)
  expect(Date.now()).not.toBe(at)
  return at
}
const undoTakesTheDuty = async () => { await doing(() => { expect(globalUndo().ok).toBe(true) }); expect(row(), 'the first Undo takes back the duty itself').toBeUndefined() }

it('No again from the desktop List', async () => {
  const at = await start({ [SAT]: 0 })
  await press($('[data-oilrev]'))
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect(tid('oilconf')).toBeNull()
  expect(row().oil).toEqual({ [SAT]: 0 })
  expect.soft(row().modAt).toBe(at)
  await undoTakesTheDuty()
})
it('Yes again from the input’s own window: it closes, as a save with nothing changed does', async () => {
  const at = await start({ [SAT]: 1 })
  await doing(() => setInpEdit(row()))
  await press(tid('oil-revise'))
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect(INPEDIT).toBeNull()
  expect(row().oil).toEqual({ [SAT]: 1 })
  expect.soft(row().modAt).toBe(at)
  await undoTakesTheDuty()
})
it('an answer turned over is still a change, by both doors', async () => {
  const at = await start({ [SAT]: 0 })
  await press($('[data-oilrev]'))
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect([row().oil[SAT], row().modAt === at]).toEqual([1, false])
  const then = row().modAt
  on(15, 15)
  await doing(() => setInpEdit(row()))
  await press(tid('oil-revise'))
  await press(tid('oil-no'))
  await press(tid('oilconf-save'))
  expect([row().oil[SAT], row().modAt === then]).toEqual([0, false])
})

/* …AND THE ANSWER IS YES OR NO, never the amount it was stored at (the read by four of 22 Dec 26 — all four seats). The "Full
   day of OIL" line moved after a five-hour duty's Yes: Yes again read as a change, half a day to a full one, stamped, a step
   of Undo and a history line, for an answer nobody changed. The hours give the amount wherever it is counted. */
describe('after the "Full day of OIL" line has moved', () => {
  const SUN = '2026-07-19'
  const line = (min: number) => { VCONF.oilFullMin = min; rulesSave() }
  const history = () => ELOG.rows.filter((x: any) => String(x.lbl).includes(' · OIL')).length
  async function five(oil: Record<string, number>, people: string[] = [PID.saber], endDate?: string) {
    await app('saber')
    await press($('#topnav a[data-page="inputs"]'))
    await doing(() => {
      INPUTS.length = 0; line(360)
      expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 18', ...(endDate ? { endDate } : {}), yr: 2026, allday: false, s: 540, e: 840, remarks: '' }), people, { oil })).toBe(true)
      setInpView('table'); line(240)
    })
    on(15, 14)
    return [row().modAt, history()]
  }
  it.each(['the List', 'the window', 'the window, an input of two'])('Yes again from %s is no change', async door => {
    const was = await five({ [SAT]: 0.5 }, door.endsWith('two') ? ['rocky', 'ammo'] : undefined)
    if (door === 'the List') await press($('[data-oilrev]'))
    else { await doing(() => setInpEdit(row())); await press(tid('oil-revise')) }
    await press(tid('oil-yes'))
    await press(tid('oilconf-save'))
    expect.soft(row().oil).toEqual({ [SAT]: 0.5 })
    expect.soft([row().modAt, history()]).toEqual(was)
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect([VCONF.oilFullMin, row().oil], 'the first Undo takes back his last real change, the line he moved').toEqual([360, { [SAT]: 0.5 }])
  })
  /* one day's Yes repeated and the other turned: both at the amount the question showed, so the history says what it now earns.
     Filed for two others: the gate lets a member's own input through before it asks about its OIL, so his own proved nothing of
     it (the read of 22 Dec 26) */
  it.each(['saber', 'ranger'] as const)('one day repeated and one turned, by %s who filed it for two others: a real change, at the amounts asked', who => {
    const men = ['rocky', 'ammo'], moved = (min: number) => { signInAs('saber'); line(min); signInAs(who) }
    INPUTS.length = 0; moved(360)
    expect(commitInput(null, draftOf({ person: men[0], type: 'Duty', title: 'Trip', date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: false, s: 540, e: 840, remarks: '' }), men, { oil: { [SAT]: 0.5, [SUN]: 0 } })).toBe(true)
    moved(240)
    expect(commitInput(row(), draftOf(row()), men, { oil: { [SAT]: 1, [SUN]: 1 } })).toBe(true)
    expect(row().oil).toEqual({ [SAT]: 1, [SUN]: 1 })
  })
  it('a day the question did not ask is left as it was, and a first No is written', () => {
    expect(mergeOil({ oil: { [SAT]: 0.5 } }, { [SUN]: 0 })).toEqual({ [SAT]: 0.5, [SUN]: 0 })
    expect(oilStands({ oil: { [SAT]: 0.5 } }, { [SUN]: 0 })).toBe(false)
    expect(oilStands({}, { [SUN]: 0 })).toBe(false)
    expect([oilStands({ oil: { [SAT]: 0.5 } }, { [SAT]: 1 }), oilStands({ oil: { [SAT]: 0.5 } }, { [SAT]: 0 })]).toEqual([true, false])
  })
})

/* AN INPUT OF SEVERAL CLOSES AS QUIETLY (the same read): its window said "Input updated" for an answer that changed nothing */
describe('an input of several, saved with nothing changed', () => {
  async function shared(people: string[]) {
    await app('saber')
    await press($('#topnav a[data-page="inputs"]'))
    await doing(() => {
      INPUTS.length = 0
      expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), people, { oil: { [SAT]: 1 } })).toBe(true)
    })
    on(15, 14)
    await doing(() => setInpEdit(row()))
    const said: string[] = [], toast = HOOKS.toast
    HOOKS.toast = ((m: any, k: any) => { said.push(String(m)); return (toast as any)(m, k) }) as any
    return { said, at: row().modAt }
  }
  it('the answer that stands, given again: the window closes and says nothing', async () => {
    const { said, at } = await shared(['rocky', 'ammo'])
    await press(tid('oil-revise'))
    await press(tid('oil-yes'))
    await press(tid('oilconf-save'))
    expect([INPEDIT, said, row().modAt]).toEqual([null, [], at])
  })
  it('…and with a remark typed it is saved, and says so', async () => {
    const { said } = await shared(['rocky', 'ammo'])
    await typeIn('#inpEditRmk', 'Bring keys')
    await press(tid('oil-revise'))
    await press(tid('oil-yes'))
    await press(tid('oilconf-save'))
    expect([INPEDIT, said, row().remarks, row().oil]).toEqual([null, ['Input updated'], 'Bring keys', { [SAT]: 1 }])
  })
  /* a man taken out and put back is no change: `person`, which followed the picker down to the one left, is nobody's choice in a group */
  it.each(['Save', 'the ✕'])('the first man taken out and put back, then %s: it closes and says nothing', async door => {
    const { said, at } = await shared(['rocky', 'ammo'])
    await press($('[data-pp="rocky"]'))
    await press($('[data-pp="rocky"]'))
    expect(tid('pp-count')?.textContent).toContain('2 picked')
    await press(door === 'Save' ? $('#inpEditSave') : tid('win-inputedit-x'))
    expect([INPEDIT, said, idsOf(row()), row().modAt]).toEqual([null, [], ['rocky', 'ammo'], at])
  })
})

/* THE LIST'S "OIL" WRITES TO THE INPUT AS IT IS NOW: put back by an Undo while the question stood it is a new object, and the
   question went on holding the old one: it said "OIL decision updated" with nothing saved */
it('the input put back by an Undo behind the List’s question: the answer lands on the live input', async () => {
  await start({ [SAT]: 0 })
  await doing(() => { expect(setInpField(row(), 'rmks', 'Bring keys')).toBe(true) })
  await press($('[data-oilrev]'))
  const old = row()
  await doing(() => { expect(globalUndo().ok).toBe(true) })
  expect(row(), 'an Undo of its remark puts the input back as a new object').not.toBe(old)
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect([row().oil, row().remarks]).toEqual([{ [SAT]: 1 }, ''])
})
it('…and the input gone meanwhile: it says so, and writes nothing', async () => {
  await start({ [SAT]: 0 })
  await press($('[data-oilrev]'))
  const said: string[] = [], toast = HOOKS.toast
  HOOKS.toast = ((m: any, k: any) => { said.push(String(m)); return (toast as any)(m, k) }) as any
  await doing(() => { INPUTS.length = 0 })
  await press(tid('oil-yes'))
  await press(tid('oilconf-save'))
  expect([INPUTS.length, said]).toEqual([0, ['That input is no longer there — nothing was saved']])
})
