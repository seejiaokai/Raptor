// @vitest-environment jsdom
/* WHO THE INPUT'S WINDOW IS FOR HAS ONE ANSWER (the three readers of 22 Dec 26, two of whom called the old shape wrong; the
   plan docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-4.md and its corrections C1 to C8). The window kept it
   twice, the picker's list and the draft's person, and each reader chose one of them: a man taken out and put back left
   the other behind, so once an Undo had put the input back to one man, Save handed it to somebody the window did not
   show, or asked about a change nobody had made. Through the real window and its real buttons.
   HIS OWN UNDO ASKS NOTHING SINCE D4359 (22 Dec 26): where the change behind the window is his Undo or Redo, the people are
   the ones it went back to and no choice is put to him (ui/msq-input-window-undo.test.tsx). Five answers here turned with
   it, each marked; a change made any other way asks as before. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { globalRedo, globalUndo } from '../undo'
import { setPage } from '../state/view'
import { askOilIfPending, commitInput, draftOf } from './inputedit'
import { INPEDIT, OILASK, setInpEdit, setOilAsk } from './pops'

withThird()
const HEX = 'rocky', CINDER = 'ammo', ACE = 'dj', TALLY = 'nick', SABER = PID.saber
const SAT = '2026-07-18'
let said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })

const row = () => INPUTS.find((x: any) => x.title === 'Trip') as any
const says = () => [idsOf(row()), row().remarks]
/* a save made behind the window: who is in it, and anything else of it */
const save = (people: string[], more: any = {}, oil?: Record<string, number>) =>
  expect(commitInput(row(), { ...draftOf(row()), ...more }, people, oil ? { oil } : undefined)).toBe(true)
const behind = (people: string[], more: any = {}, oil?: Record<string, number>) => doing(() => save(people, more, oil))
const undone = () => doing(() => { expect(globalUndo().ok).toBe(true) })
async function start(people: string[], x: { day?: number; oil?: Record<string, number>; page?: string; first?: () => void; remarks?: string } = {}) {
  await app('saber')
  await doing(() => setPage(x.page ?? 'inputs'))
  await doing(() => {
    INPUTS.length = 0
    expect(commitInput(null, draftOf({ person: people[0], type: 'Duty', title: 'Trip', date: 'Jul ' + (x.day ?? 15), yr: 2026, allday: true, remarks: x.remarks ?? '' }), people, x.oil ? { oil: x.oil } : undefined)).toBe(true)
  })
  if (x.first) await doing(x.first)
  await doing(() => setInpEdit(row()))
}
const puck = (id: string) => press($(`[data-pp="${id}"]`), PEOPLE[id].cs)
const lit = () => [...document.querySelectorAll('[data-pp][aria-pressed="true"]')].map(e => e.getAttribute('data-pp')).sort()
const box = () => $('#inpEditPerson') as HTMLSelectElement | null
const choose = (id: string) => act(async () => { fireEvent.change(box()!, { target: { value: id } }) })
const shown = () => (box() ? [box()!.value] : lit())
const clashRow = () => tid('inped-clash')?.querySelector('.inped-ask-q')?.textContent ?? null
const clash = () => [...(tid('inped-clash')?.querySelectorAll('.inped-ask-q') ?? [])].map(x => x.textContent)
const pressSave = () => press($('#inpEditSave'), 'Save')
const CHOOSE = 'Choose which to keep first — your change, or the one made while this window was open'

describe('a man taken out and put back leaves nothing behind', () => {
  it.each([[15, true], [15, false], [18, true]])('day %i, the first of two out (and back: %s), the second undone behind it: Save leaves the one man shown', async (day, back) => {
    await start([HEX], { day: day as number, ...(day === 18 ? { oil: { [SAT]: 1 } } : {}), first: () => save([HEX, CINDER]) })
    await puck(HEX)
    if (back) await puck(HEX)
    await undone()
    expect([idsOf(row()), shown(), clash()]).toEqual([[HEX], [HEX], []])
    await pressSave()
    expect([INPEDIT, idsOf(row())]).toEqual([null, [HEX]])
  })
  it('the change that made it a group undone: nothing is in dispute, nothing is asked, and it is Saber’s with his Yes', async () => {
    await start([SABER], { day: 18, oil: { [SAT]: 1 }, first: () => save([HEX, CINDER], {}, { [SAT]: 0 }) })
    await puck(HEX); await puck(HEX)
    await undone()
    expect([idsOf(row()), shown(), clash()]).toEqual([[SABER], [SABER], []])
    await pressSave()
    expect([INPEDIT, idsOf(row()), row().oil, tid('oilconf')]).toEqual([null, [SABER], { [SAT]: 1 }, null])
  })
  it('three men, two of them out and back, the first taken off behind it: nothing is in dispute', async () => {
    await start([HEX, CINDER, SABER])
    for (const p of [HEX, CINDER, HEX, CINDER]) await puck(p)
    await behind([CINDER, SABER])
    expect(clash()).toEqual([])
    await pressSave()
    expect([INPEDIT, idsOf(row())]).toEqual([null, [CINDER, SABER]])
  })
})

describe('one man picked, the input handed to another behind the window', () => {
  /* Hex's Saturday duty open, Ace picked in the one-person list, the input handed to Cinder behind it */
  async function dispute(x: Parameters<typeof start>[1] = {}) {
    await start([HEX], { day: 18, oil: { [SAT]: 1 }, ...x })
    await choose(ACE)
    await behind([CINDER], {}, { [SAT]: 0 })
  }
  it('the window keeps Ace alone and asks, naming the two men; Save waits for the choice', async () => {
    await dispute()
    expect([shown(), clash()]).toEqual([[ACE], ['person — theirs Cinder, yours Ace']])
    await pressSave()
    expect([said.at(-1), idsOf(row())]).toEqual([CHOOSE, [CINDER]])
  })
  it('"Keep mine", then Save: the OIL question for a new holder, and it is Ace’s alone', async () => {
    await dispute()
    await press(tid('inped-clash-mine-person'))
    expect([clash(), shown()]).toEqual([[], [ACE]])
    await pressSave()
    expect(tid('oilconf')?.textContent).toContain('OIL: Ace, Trip')
    await press(tid('oil-yes')); await press(tid('oilconf-save'))
    expect([INPEDIT, idsOf(row()), row().oil]).toEqual([null, [ACE], { [SAT]: 1 }])
  })
  it('"Take theirs": Cinder, with nothing left to save', async () => {
    await dispute()
    await press(tid('inped-clash-theirs-person'))
    expect([clash(), shown()]).toEqual([[], [CINDER]])
    await pressSave()
    expect([INPEDIT, tid('oilconf'), idsOf(row()), row().oil]).toEqual([null, null, [CINDER], { [SAT]: 0 }])
  })
  /* (turned by D4359: Ace stayed picked) */
  it('the hand-over undone: nothing is in dispute and it is Hex’s again, as the Undo left it', async () => {
    await dispute()
    await undone()
    expect([idsOf(row()), clash(), shown()]).toEqual([[HEX], [], [HEX]])
  })
  it('handed on again to Saber: the row names him, and "Take theirs" is him', async () => {
    await dispute()
    await behind([SABER], {}, { [SAT]: 0 })
    expect(clash()).toEqual(['person — theirs Saber, yours Ace'])
    await press(tid('inped-clash-theirs-person'))
    expect(shown()).toEqual([SABER])
  })
  it('handed to Ace, the very man he picked: that ends it, and Save has nothing to write', async () => {
    await dispute()
    await behind([ACE], {}, { [SAT]: 0 })
    expect([clash(), shown()]).toEqual([[], [ACE]])
    const at = row().modAt
    await pressSave()
    expect([INPEDIT, idsOf(row()), row().modAt]).toEqual([null, [ACE], at])
  })
  it('he picks Cinder himself: that ends it too', async () => {
    await dispute()
    await choose(CINDER)
    expect(clash()).toEqual([])
    await pressSave()
    expect([INPEDIT, idsOf(row())]).toEqual([null, [CINDER]])
  })
  it('a man added beside Cinder is not mixed into his pick; "Take theirs" takes both, the switch on', async () => {
    await dispute()
    await behind([CINDER, TALLY])
    expect([shown(), clash()]).toEqual([[ACE], ['person — theirs Cinder, Tally, yours Ace']])
    await press(tid('inped-clash-theirs-person'))
    expect([tid('pp-several')?.getAttribute('aria-checked'), lit()]).toEqual(['true', [CINDER, TALLY].sort()])
    await pressSave()
    expect(idsOf(row())).toEqual([CINDER, TALLY])
  })
  it('what his pick was made over is forgotten once it is settled: a later pick is judged over its own man', async () => {
    await dispute({ day: 15, oil: undefined })
    await press(tid('inped-clash-mine-person'))
    await choose(CINDER)
    await behind([SABER])
    expect([shown(), clash()], 'nothing of his to keep: followed').toEqual([[SABER], []])
    await choose(ACE)
    await behind([HEX])
    expect(clash(), 'picked over Saber, not over Hex').toEqual(['person — theirs Hex, yours Ace'])
  })
  it('the "Several people" switch left on by a man added and undone behind it: still one man against another', async () => {
    await start([HEX])
    await behind([HEX, CINDER]); await undone()
    expect([shown(), tid('pp-several')?.getAttribute('aria-checked')]).toEqual([[HEX], 'true'])
    await puck(ACE); await puck(HEX)
    await behind([SABER])
    expect([shown(), clash()]).toEqual([[ACE], ['person — theirs Saber, yours Ace']])
  })
  it('the same on the schedule, its one-person list back after a group: never two men saved unasked', async () => {
    await start([HEX, CINDER], { page: 'editsched' })
    await behind([HEX])
    await choose(ACE)
    await behind([SABER])
    expect(shown()).toEqual([ACE])
    await pressSave()
    expect([said.at(-1), idsOf(row())]).toEqual([CHOOSE, [SABER]])
  })
})

describe('people and another field changed in one go behind the window', () => {
  /* (turned by D4359: the question about the person stood, Ace picked, and Save waited for it) */
  it('an Undo that takes back the people and a remark together shows both as they were, and asks nothing', async () => {
    await start([CINDER], { remarks: 'old', first: () => save([HEX], { remarks: 'new' }) })
    await choose(ACE)
    await undone()
    expect([says(), clash(), shown()]).toEqual([[[CINDER], 'old'], [], [CINDER]])
    expect(($('#inpEditRmk') as HTMLInputElement).value).toBe('old')
    await pressSave()
    expect([INPEDIT, idsOf(row())]).toEqual([null, [CINDER]])
  })
  /* (turned by D4359: each was asked, and the remark kept as his was stored) */
  it('…and where he typed a remark too, that is replaced as well: neither is asked', async () => {
    await start([CINDER], { remarks: 'old', first: () => save([HEX], { remarks: 'new' }) })
    await choose(ACE); await typeIn('#inpEditRmk', 'mine')
    await undone()
    expect([clash(), shown(), ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([[], [CINDER], 'old'])
    await pressSave()
    expect([INPEDIT, says()]).toEqual([null, [[CINDER], 'old']])
  })
  it('the same two changed by somebody else: each is asked, and one answered leaves the other', async () => {
    await start([HEX], { remarks: 'new' })
    await choose(ACE); await typeIn('#inpEditRmk', 'mine')
    await behind([CINDER], { remarks: 'old' })
    expect(clash().sort()).toEqual(['person — theirs Cinder, yours Ace', 'remarks — theirs “old”, yours “mine”'])
    await press(tid('inped-clash-mine-remarks'))
    expect(clash()).toEqual(['person — theirs Cinder, yours Ace'])
    await press(tid('inped-clash-theirs-person'))
    await pressSave()
    expect(says()).toEqual([[CINDER], 'mine'])
  })
})

describe('his whole choice taken away behind the window', () => {
  const open = () => start([HEX], { first: () => save([HEX, CINDER]) })
  /* (turned by D4359: it was asked, Cinder still picked) */
  it('Hex out, a remark typed for Cinder, Cinder’s adding undone: Hex is shown, the remark still in sight, and Save writes what is shown', async () => {
    await open()
    await puck(HEX); await typeIn('#inpEditRmk', 'Bring keys')
    await undone()
    expect([clash(), shown(), ($('#inpEditRmk') as HTMLInputElement).value]).toEqual([[], [HEX], 'Bring keys'])
    await pressSave()
    expect([INPEDIT, says()]).toEqual([null, [[HEX], 'Bring keys']])
  })
  it('Hex out, a remark typed for Cinder, Cinder taken off by somebody else: asked, never written on Hex’s duty', async () => {
    await open()
    await puck(HEX); await typeIn('#inpEditRmk', 'Bring keys')
    await behind([HEX])
    expect([clashRow(), shown()]).toEqual(['person — theirs Hex, yours Cinder', [CINDER]])
    await pressSave()
    expect([says(), INPEDIT === null]).toEqual([[[HEX], ''], false])
    await press(tid('inped-clash-mine-person')); await pressSave()
    expect(says()).toEqual([[CINDER], 'Bring keys'])
  })
  /* (turned by D4359: it was the Undo of Cinder's adding that asked) */
  it('…"Take theirs": the remark is Hex’s, by his own press', async () => {
    await open()
    await puck(HEX); await typeIn('#inpEditRmk', 'Bring keys')
    await behind([HEX])
    await press(tid('inped-clash-theirs-person')); await pressSave()
    expect(says()).toEqual([[HEX], 'Bring keys'])
  })
  it('the same with nothing typed closes quietly on Hex', async () => {
    await open()
    await puck(HEX)
    await undone()
    expect([clash(), shown()]).toEqual([[], [HEX]])
    await pressSave()
    expect([INPEDIT, says()]).toEqual([null, [[HEX], '']])
  })
})

describe('the control drawn shows whoever Save would write', () => {
  it('the schedule’s pop-up on two men: a third picked, one taken off behind it; both are shown and saved', async () => {
    await start([HEX, CINDER], { page: 'editsched' })
    await puck(SABER)
    await behind([HEX])
    expect(lit()).toEqual([HEX, SABER].sort())
    await pressSave()
    expect(idsOf(row())).toEqual([HEX, SABER])
  })
  it('two men picked on the Inputs page, then the schedule: the picker stays, and both are saved', async () => {
    await start([HEX])
    await press(tid('pp-several')); await puck(SABER)
    await doing(() => setPage('editsched'))
    expect(lit()).toEqual([HEX, SABER].sort())
    await pressSave()
    expect(idsOf(row())).toEqual([HEX, SABER])
  })
  it('a man put in again behind it by a Redo, then a remark saved: both are kept', async () => {
    await start([HEX], { first: () => save([HEX, CINDER]) })
    await undone()
    await doing(() => { expect(globalRedo().ok).toBe(true) })
    await typeIn('#inpEditRmk', 'Bring keys'); await pressSave()
    expect(says()).toEqual([[HEX, CINDER], 'Bring keys'])
  })
  it('the schedule’s one-person list: another man picked is saved, and is the one its OIL question names', async () => {
    await start([HEX], { page: 'editsched', day: 18, oil: { [SAT]: 1 } })
    await choose(ACE)
    await pressSave()
    expect(tid('oilconf')?.textContent).toContain('OIL: Ace, Trip')
    await press(tid('oil-no')); await press(tid('oilconf-save'))
    expect([idsOf(row()), row().oil]).toEqual([[ACE], { [SAT]: 0 }])
  })
  it('…an archived man’s input: his own name is shown, no other archived man is offered, and a remark keeps him', async () => {
    const P = PEOPLE as any
    try {
      await start([CINDER], { page: 'editsched', first: () => { P[CINDER].archived = true; P[TALLY].archived = true } })
      expect([box()!.value, box()!.selectedOptions[0]?.textContent]).toEqual([CINDER, 'Cinder'])
      expect([...box()!.options].map(o => o.value)).not.toContain(TALLY)
      await typeIn('#inpEditRmk', 'Bring keys'); await pressSave()
      expect(says()).toEqual([[CINDER], 'Bring keys'])
    } finally { delete P[CINDER].archived; delete P[TALLY].archived }
  })
  it('…a new input naming nobody: "Pick…", and Add is refused before any other question', async () => {
    await app('saber')
    await doing(() => { INPUTS.length = 0; setPage('editsched') })
    await doing(() => setInpEdit({ _new: true, _ctx: 'g', person: '', type: 'Duty', date: 'Jul 18', yr: 2026, allday: true, s: 0, e: 1439, remarks: '' }))
    expect([box()!.value, box()!.selectedOptions[0]?.textContent]).toEqual(['', 'Pick…'])
    await pressSave()
    expect([said, tid('oilconf'), INPUTS.length]).toEqual([['Pick at least one person'], null, 0])
    await choose(HEX); await pressSave()
    await press(tid('oil-no')); await press(tid('oilconf-save'))
    expect(idsOf(INPUTS[0])).toEqual([HEX])
  })
})

describe('a question the window has up, and its people changed behind it', () => {
  it('the OIL question is dropped, the window stays, and nothing is written for the man nobody asked about', async () => {
    await start([HEX], { day: 18, oil: { [SAT]: 0 }, first: () => save([CINDER], {}, { [SAT]: 0 }) })
    await press(tid('oil-revise')); await press(tid('oil-yes'))
    expect(tid('oilconf')?.textContent).toContain('Cinder')
    await undone()
    expect([tid('oilconf'), shown(), INPEDIT === row()]).toEqual([null, [HEX], true])
    expect(row().oil).toEqual({ [SAT]: 0 })
  })
  it('…and so is the document’s', async () => {
    await start([HEX])
    await act(async () => { fireEvent.change($('#inpEditType')!, { target: { value: 'LL' } }) })
    await pressSave()
    expect(tid('docconf')?.textContent).toContain('Hex')
    await behind([CINDER])
    expect([tid('docconf'), shown()]).toEqual([null, [CINDER]])
  })
  it('the same people in another order is no change of people: the question stays', async () => {
    await start([HEX, CINDER], { day: 18, oil: { [SAT]: 0 } })
    await press(tid('oil-revise'))
    await doing(() => { save([CINDER]); save([CINDER, HEX]) })
    expect(idsOf(row())).toEqual([CINDER, HEX])
    expect(tid('oilconf')).not.toBeNull()
  })
  it('the question a schedule row raised owns its window: both close, nothing written', async () => {
    await start([HEX], { page: 'editsched', day: 18, oil: { [SAT]: 0 }, first: () => save([CINDER]) })
    await doing(() => setInpEdit(null))
    await doing(() => { expect(askOilIfPending(row(), true)).toBe(true) })
    expect(tid('oilconf')?.textContent).toContain('Cinder')
    await press(tid('oil-yes'))
    await behind([SABER])
    expect([INPEDIT, tid('oilconf'), idsOf(row()), row().oil ?? null]).toEqual([null, null, [SABER], null])
  })
})

describe('a member’s window', () => {
  it('his own input handed to another man behind it: it follows, with nothing in dispute', async () => {
    await app('ranger')
    await doing(() => {
      INPUTS.length = 0; setPage('inputs')
      expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Trip', date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true)
    })
    await doing(() => setInpEdit(row()))
    await doing(() => { row().people = [{ p: HEX }] })
    expect(($('#inpEditPersonFixed')?.textContent ?? box()?.selectedOptions[0]?.textContent)).toBe('Hex')
    expect(clash()).toEqual([])
  })
  it('the bell brings him to an input that is no longer his: it opens to be read, and asks him nothing he could not save', async () => {
    await app('ranger')
    await doing(() => {
      INPUTS.length = 0; setPage('inputs')
      expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Duty', title: 'Trip', date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true)
      row().people = [{ p: HEX, by: HEX }]; row().by = HEX
      setOilAsk(row().iid, false, [SAT]); setInpEdit(row())
    })
    expect([INPEDIT === row(), $('#inpEditSave'), tid('oilconf'), OILASK, said]).toEqual([true, null, null, null, []])
  })
})
