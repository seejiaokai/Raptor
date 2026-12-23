// @vitest-environment jsdom
/* WHERE AN INPUT STANDS, CHANGED BEHIND ITS OPEN WINDOW (23 Dec 26, the fifth read of the window's fixes: three readers, each
   alone — ui/inputparts.ts partUnmoved, ui/InputWindow.tsx "the record behind the window"; his D4359, D4360, D1356, D1399).
   "Goes to" is drawn for an Other alone, and the window followed a part only where the record's own kind would save it
   differently: so a course, a duty or a meeting rejected, filed under Unavailable or put back behind the window was "no
   change". Made an Other before or after that, it was shown, and filed, where it had stood before. His own Undo or Redo: the
   window shows what it went back to, and the note names "Goes to" where a pick of his was replaced; somebody else's change
   under a pick of his: the box asks which to keep. A window with no "Goes to" on it says nothing of one. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, note, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS, placeOf } from '../engine/inputs'
import * as auth from '../state/auth'
import { mayMovePlace, setStoredRowProbe } from '../state/perms'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { notify, writeInputs } from '../state/store'
import { installGlobalUndo } from '../state/undo-wire'
import { setInpView, setPage } from '../state/view'
import { makeSchema, schemaJSON } from '../storage/schema'
import { Whiteboard } from '../storage/whiteboard'
import { globalRedo, globalUndo } from '../undo'
import { accCtl } from './html'
import { commitInput, draftOf, fieldSay, goesOf, markMoved, saveBatch } from './inputedit'
import { routeClick } from './interactions'
import { INPEDIT, setInpEdit } from './pops'

withThird()
let wb: Whiteboard, said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => { said = []; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; setStoredRowProbe(null); installGlobalUndo(); await guardTeardown() })
const HEX = 'rocky', WED = 2                                     // Wed 15 Jul 26, the third day of the loaded week
const row = () => INPUTS[0] as any
/* an input of Wed 15 Jul in the squadron's store, and nothing else */
async function filed(type: string, more: any = {}, who = HEX) {
  wb = new Whiteboard(); wb.set('settings', 'schema', schemaJSON(makeSchema(1, true)))
  await app('saber')
  await doing(() => {
    INPUTS.length = 0; setPage('inputs'); setInpView('table'); wireRows(wb); writeSeedRows(wb)
    expect(commitInput(null, { ...draftOf({ person: who, type, date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), ...more }, [who])).toBe(true)
  })
}
const openIt = () => doing(() => { setPage('inputs'); setInpView('table'); setInpEdit(row()) })
const kind = (value: string) => act(async () => { fireEvent.change($('#inpEditType')!, { target: { value } }) })
const goes = () => [tid('inpEdit-goes-line')?.textContent, tid('inpEdit-goes-g')?.getAttribute('aria-pressed'), tid('inpEdit-goes-u')?.getAttribute('aria-pressed')]
const GROUND = ['Still counted in the Leave War’s manning', 'true', 'false']
const UNAVAIL = ['Counted as away on the Leave War', 'false', 'true']
const undo = () => press($('#undoBtn'), 'Undo'), redo = () => press($('#redoBtn'), 'Redo')
/* Save, then what is stored, read again after a reload: its kind and where it stands */
const saved = async () => {
  await press($('#inpEditSave'), 'Save')
  const shut = INPEDIT === null
  await doing(() => { INPUTS.length = 0; hydrate(wb) })
  return [shut, row().type, placeOf(row())]
}
/* the schedule's own button on the input's card: x Reject, u → Unavail, g → Ground */
const card = (dest: 'x' | 'u' | 'g') => doing(() => {
  const host = document.createElement('div'); host.innerHTML = accCtl(WED, row())
  const b = host.querySelector(`[data-acc="${dest}"]`)
  expect(b, `premise: the card offers ${dest}`).not.toBeNull()
  document.body.appendChild(b!)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b!.remove() }
})
/* …the same moves as one command each, and by somebody else (another tab): no Undo of his */
const move = (acc: 'r' | 'u') => doing(() => { expect(saveBatch(() => { row().acc = acc; markMoved(row()) })).toBe(true) })
const theirs = (acc: 'r' | 'u') => act(async () => { writeInputs(() => { row().acc = acc; row().schedPlaced = true }); notify() })
const asks = () => [...(tid('inped-clash')?.querySelectorAll('.inped-ask-q') ?? [])].map(x => x.textContent!.split(' — ')[0])
const REPLACED = 'Your change to “Goes to” was replaced.'

describe.each([['the schedule’s own Reject', () => card('x')], ['the same move as one command', () => move('r')]])(
  'a course under Unavailable, rejected (%s), its window opened and the Reject undone', (_n, reject) => {
    async function undone() {
      await filed('CSE')
      expect([row().acc, placeOf(row())], 'premise: a course lands under Unavailable by itself (D1372)').toEqual(['u', 'u'])
      await reject()
      expect(row().acc, 'premise: rejected').toBe('r')
      await openIt(); await undo()
      expect([row().type, row().acc, INPEDIT === row()], 'premise: under Unavailable again, its window still on it').toEqual(['CSE', 'u', true])
    }
    it('made an Other then: "Goes to" shows where it stands', async () => {
      await undone(); await kind('Other')
      expect(goes()).toEqual(UNAVAIL)
    })
    it('…and Save leaves it there', async () => {
      await undone(); await kind('Other')
      expect(await saved()).toEqual([true, 'Other', 'u'])
    })
  })

describe('a course, and his own Undo', () => {
  it('(pin) never rejected: made an Other it stays under Unavailable', async () => {
    await filed('CSE'); await openIt(); await kind('Other')
    expect(goes()).toEqual(UNAVAIL)
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
  it('rejected, then filed under Unavailable, the filing undone: made an Other by a scheduler it goes to the Ground Programme (D1399)', async () => {
    await filed('CSE'); await move('r'); await move('u')
    await openIt(); await undo()
    expect([row().acc, INPEDIT === row()], 'premise: rejected again').toEqual(['r', true])
    await kind('Other')
    expect(goes()).toEqual(GROUND)
    expect(await saved()).toEqual([true, 'Other', 'g'])
  })
  it('rejected and made an Other in the window BEFORE the Reject is undone: the same, shown and saved', async () => {
    await filed('CSE'); await move('r')
    await openIt(); await kind('Other')
    expect(goes(), 'premise: a rejected course a scheduler makes an Other goes to the Ground Programme').toEqual(GROUND)
    await undo()
    expect([row().type, row().acc], 'premise').toEqual(['CSE', 'u'])
    expect(goes()).toEqual(UNAVAIL)
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
})

describe('a duty being made an Other, "Goes to" not touched', () => {
  it('(pin) the saved kind an Other already: the place changed behind it is shown', async () => {
    await filed('Other', { goes: 'g' }); await openIt()
    expect(goes(), 'premise').toEqual(GROUND)
    await theirs('u')
    expect([goes(), asks()]).toEqual([UNAVAIL, []])
  })
  it('filed under Unavailable by somebody else: shown there, nothing asked, and Save leaves it there', async () => {
    await filed('Duty'); await openIt(); await kind('Other')
    expect(goes(), 'premise').toEqual(GROUND)
    await theirs('u')
    expect([goes(), asks()]).toEqual([UNAVAIL, []])
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
  it('the same filed BEFORE he picks the kind', async () => {
    await filed('Duty'); await openIt()
    await theirs('u')
    await kind('Other')
    expect(goes()).toEqual(UNAVAIL)
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
  it('filed under Unavailable, and the filing undone by himself: Save does not file it again', async () => {
    await filed('Duty'); await card('x'); await card('u')
    expect(row().acc, 'premise').toBe('u')
    await openIt(); await kind('Other')
    expect(goes(), 'premise').toEqual(UNAVAIL)
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(row().acc, 'premise: rejected again, as before the filing').toBe('r')
    expect(goes()).toEqual(GROUND)
    expect(await saved()).toEqual([true, 'Other', 'g'])
  })
  it('Reject and → Unavail undone, the kind picked, both redone: shown where his Redo put it, and left there', async () => {
    await filed('Duty'); await card('x'); await card('u')
    await doing(() => { expect(globalUndo().ok).toBe(true) }); await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(goesOf(row()), 'premise: on the programme again').toBe('g')
    await openIt(); await kind('Other')
    await doing(() => { expect(globalRedo().ok).toBe(true) }); await doing(() => { expect(globalRedo().ok).toBe(true) })
    expect(goesOf(row()), 'premise').toBe('u')
    expect(goes()).toEqual(UNAVAIL)
    expect(note(), 'he picked nothing there, so nothing of his was replaced').not.toContain('replaced')
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
})

describe('a meeting being made an Other, "Unavailable" picked by him', () => {
  const picked = async () => { await openIt(); await kind('Other'); await press(tid('inpEdit-goes-u')) }
  it('rejected by somebody else: he is asked which to keep, and Save waits for it', async () => {
    await filed('Meeting'); await picked()
    await theirs('r')
    expect(asks()).toEqual(['Goes to'])
    await press($('#inpEditSave'))
    expect([goesOf(row()), said.at(-1)]).toEqual(['r', expect.stringContaining('Choose which to keep')])
    await press(tid('inped-clash-mine-goes'))
    expect([goes(), asks()]).toEqual([UNAVAIL, []])
    expect(await saved()).toEqual([true, 'Other', 'u'])
  })
  it('…"Take theirs": as an Other a scheduler makes of a rejected input, the Ground Programme (D1399)', async () => {
    await filed('Meeting'); await picked()
    await theirs('r')
    await press(tid('inped-clash-theirs-goes'))
    expect([goes(), asks()]).toEqual([GROUND, []])
    expect(await saved()).toEqual([true, 'Other', 'g'])
  })
  it('…and put back again by them: nothing is in dispute any more, his pick stands', async () => {
    await filed('Meeting'); await picked()
    await theirs('r')
    await act(async () => { writeInputs(() => { delete row().acc }); notify() })
    expect([goes(), asks()]).toEqual([UNAVAIL, []])
  })
  it('his own Redo of a Reject: his pick is replaced, and the note says so', async () => {
    await filed('Meeting'); await move('r'); await undo()
    expect(goesOf(row()), 'premise').toBe('g')
    await picked()
    await redo()
    expect([goesOf(row()), INPEDIT === row()], 'premise').toEqual(['r', true])
    expect([tid('inpEdit-goes-u')!.getAttribute('aria-pressed'), asks()]).toEqual(['false', []])
    expect(note()).toContain(REPLACED)
  })
  it('his own Undo of the Reject: the same', async () => {
    await filed('Meeting'); await move('r'); await picked()
    await undo()
    expect(goesOf(row()), 'premise').toBe('g')
    expect([goes(), asks()]).toEqual([GROUND, []])
    expect(note()).toContain(REPLACED)
  })
  it('(pin) the same Undo where it was an Other before he opened it', async () => {
    await filed('Meeting'); await doing(() => { expect(commitInput(row(), { ...draftOf(row()), type: 'Other' }, [HEX])).toBe(true) })
    await move('r'); await openIt(); await press(tid('inpEdit-goes-u'))
    await undo()
    expect(goes()).toEqual(GROUND)
    expect(note()).toContain(REPLACED)
  })
})

describe('the box says what a rejected input is', () => {
  const q = () => [...tid('inped-clash')!.querySelectorAll('.inped-ask-q')].map(x => x.textContent)
  it.each(['Other', 'Meeting'])('an input (%s) he is sending to Unavailable, rejected by somebody else: "rejected by a scheduler", never "the programme"', async type => {
    await filed(type); await openIt(); if (type !== 'Other') await kind('Other')
    await press(tid('inpEdit-goes-u'))
    await theirs('r')
    expect(q()).toEqual(['Goes to — theirs rejected by a scheduler, yours Unavailable'])
  })
  it('(pin) …as the window itself says it, of an Other, once he takes theirs', async () => {
    await filed('Other'); await openIt(); await press(tid('inpEdit-goes-u'))
    await theirs('r'); await press(tid('inped-clash-theirs-goes'))
    expect(goes()).toEqual(['Rejected by a scheduler', 'false', 'false'])
  })
  it('(pin) the programme and Unavailable keep the words they had', () => {
    expect([fieldSay('goes', { goes: 'g' }), fieldSay('goes', { goes: 'u' })]).toEqual(['the programme', 'Unavailable'])
  })
})

describe('(pin) a window with no "Goes to" on it says nothing of one', () => {
  const quiet = () => expect([tid('inpEdit-goes-line'), asks(), said]).toEqual([null, [], []])
  it.each(['CSE', 'Attach', 'OD', 'Duty'])('%s, a remark typed: rejected by somebody else, no box and no note', async type => {
    await filed(type); await openIt(); await typeIn('#inpEditRmk', 'mine')
    said = []
    await theirs('r')
    quiet()
    expect(($('#inpEditRmk') as HTMLInputElement).value).toBe('mine')
  })
  it('the same, his own Undo of the Reject: the Undo’s note is as it always was', async () => {
    await filed('CSE'); await move('r'); await openIt(); await typeIn('#inpEditRmk', 'mine')
    said = []
    await undo()
    expect(row().acc, 'premise').toBe('u')
    quiet()
    expect([note().includes('Undid: '), note().includes('replaced')]).toEqual([true, false])
  })
  it('an Other for ALL AVAIL, which has no such box: rejected, no box', async () => {
    await filed('Other', {}, 'allavail'); await openIt(); await typeIn('#inpEditRmk', 'mine')
    said = []
    await theirs('r')
    quiet()
  })
})

/* A MEMBER'S OWN WINDOW, A SCHEDULER MOVING HIS INPUT MEANWHILE (another device; the sixth read, two readers). Where it stands is the
   scheduler's from then on (his D1388, D1398, D1399): shown and locked, never put to him. The box offered "Keep mine", which Save
   then kept nowhere, and the ✕ asked about a pick that was no longer his. */
describe('a member picking "Unavailable" as a scheduler takes the place of his input', () => {
  /* a scheduler's own command, by a session of his: the member's is back before anything is drawn */
  const scheduler = (acc: string) => act(async () => {
    const s = auth.SESSION, was = auth.ME
    auth.setSession({ user: 'stiff', role: 'admin' } as any); auth.setMe('stiff')
    try { expect(writeInputs(() => { row().acc = acc; row().schedPlaced = true }), 'premise: written').toBe(true) } finally { auth.setSession(s); auth.setMe(was) }
    notify()
  })
  const opened = async (type: string) => {
    await app('ranger')
    await doing(() => {
      INPUTS.length = 0; setPage('inputs'); setInpView('table')
      expect(commitInput(null, draftOf({ person: PID.ranger, type, date: 'Jul 15', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true)
    })
    await doing(() => setInpEdit(row()))
    if (type !== 'Other') await kind('Other')
    await press(tid('inpEdit-goes-u'))
    expect([goes()[2], mayMovePlace(row())], 'premise: his to pick').toEqual(['true', true])
  }
  it.each(['Meeting', 'Other'])('%s, rejected: it says so, asks him nothing, and Save leaves it rejected', async type => {
    await opened(type); await scheduler('r')
    expect([goes()[0], !!tid('inped-clash')]).toEqual(['Rejected by a scheduler', false])
    await press($('#inpEditSave'))
    expect([INPEDIT, row().type, goesOf(row())]).toEqual([null, 'Other', 'r'])
  })
  it('put on the Ground Programme, where it stood already: his pick is let go, and the ✕ has nothing to ask about', async () => {
    await opened('Other'); await scheduler('g')
    expect(goes()[0], 'premise: shown locked').toMatch(/^A scheduler moved it here: still counted/)
    await press(tid('win-inputedit-x'))
    expect([!!tid('inped-escask'), INPEDIT]).toEqual([false, null])
  })
  /* …and a question already up over that pick goes with it (the seventh read, three readers): it asked about changes there were none of */
  it.each(['r', 'g', 'u'])('"Close it and lose them?" up over his pick alone, then moved (%s): the question goes, the window stays', async acc => {
    await opened('Other'); await press(tid('win-inputedit-x'))
    expect(!!tid('inped-escask'), 'premise: asked about his pick').toBe(true)
    await scheduler(acc)
    expect([!!tid('inped-escask'), !!INPEDIT]).toEqual([false, true])
  })
  it('"Open the other input and lose them?" the same', async () => {
    await opened('Other')
    await doing(() => {
      expect(commitInput(null, draftOf({ person: PID.ranger, type: 'Meeting', date: 'Jul 16', yr: 2026, allday: true, remarks: '' }), [PID.ranger])).toBe(true)
    })
    const his = INPEDIT, other = INPUTS.find((x: any) => x.type === 'Meeting')
    await doing(() => setInpEdit(other as any))
    expect(!!tid('inped-swap'), 'premise: asked before the other opens').toBe(true)
    await act(async () => {
      const s = auth.SESSION, was = auth.ME
      auth.setSession({ user: 'stiff', role: 'admin' } as any); auth.setMe('stiff')
      try { expect(writeInputs(() => { const r = INPUTS.find((x: any) => x.iid === (his as any).iid) as any; r.acc = 'r'; r.schedPlaced = true })).toBe(true) } finally { auth.setSession(s); auth.setMe(was) }
      notify()
    })
    expect(!!tid('inped-swap')).toBe(false)
  })
  it('(pin) with a remark of his too, that question stays', async () => {
    await opened('Other'); await typeIn('#inpEditRmk', 'mine'); await press(tid('win-inputedit-x'))
    await scheduler('r')
    expect(!!tid('inped-escask')).toBe(true)
  })
  it('(pin) something else he typed is still his: the ✕ asks', async () => {
    await opened('Other'); await typeIn('#inpEditRmk', 'mine'); await scheduler('r')
    await press(tid('win-inputedit-x'))
    expect([!!tid('inped-escask'), !!tid('inped-clash')]).toEqual([true, false])
  })
})
