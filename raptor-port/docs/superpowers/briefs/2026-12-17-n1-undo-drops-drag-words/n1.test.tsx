// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-4, PART (c) — THE LEAVE WAR'S PANEL FOR PICKED DAYS AT UNDO AND REDO, AND THE EVENTS WINDOW'S UNDO
   (chat 323, the night of 8 Dec 26; the G1-4 brief's Revision 4 — the coordinator's decisions 2 to 4 — and its second Fable
   check's F1, F2, F3).

   His rule, card 154 part 1 ("So it will ask" — his D3413 137 A, D3613 122 B): the panel for a block of picked days
   ("Selected days", ruled D3442, card 154's reading 15) is closed by every Undo or Redo that is applied — the step's own signal
   drops the selection (leavewar/ui/Matrix.tsx, state/undo-wire.ts postRestore) — so with two boxes changed it asks first. A
   step whose changes are all of the mission roles leaves the panel open (postRestore returns before its signal): no card.
   The panel's words are never written after Discard (F2): it goes by the step's own signal, as today — its own close keeps
   one man's typed words on his days, which would be a new step after the Undo.

   THE EVENTS WINDOW'S UNDO (F3; the coordinator's fact of the night, pressed on the running app): with the panel open the Events
   window is lifted above it (481) while its delete note with Undo stays at 420, under the window — no press reaches that Undo
   while the panel is open. Pinned here, by name; leavewar/ui/EventsSheet.tsx is left as it is. The hook is the engine's, so
   the day the note can be pressed the card comes there too.

   Written FIRST and seen failing on part (b)'s code, but for the pins. The world: three squadrons (withThird); Hunter, 142's
   admin, on the Leave War. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { withThird, PID } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { homeOn, todayIso } from '../state/units'
import { _timelineEntries, undoState, globalUndo } from '../undo/timeline'
import { notify } from '../state/store'
import { _squadronRefusal, undoPress } from '../state/undo-wire'
import { warSheetCounts } from '../state/guard'
import { discardStanding } from '../ui/discard'
import { $, tid, app, press, settle, guardTeardown, goLeaveWar } from '../test-support/msq-guard-testkit'
import { fileFor, storedAnywhere } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const panel = () => tid('select-sheet')
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const pressUndo = () => deskPress($('#undoBtn'), 'the top bar\'s Undo')
const pressRedo = () => deskPress($('#redoBtn'), 'the top bar\'s Redo')
/** a man of 142's other than Hunter and Ranger, on the grid */
const man = (): string => Object.keys(PEOPLE).find(id => { const p = (PEOPLE as any)[id]; return !p.special && !p.archived && id !== PID.hunter && id !== PID.ranger && homeOn(id, todayIso()) === 'u142' && !!tid(`cell-${id}-2026-07-20`) })!
/** his days 20–21 Jul picked by a drag on the grid (the panel opens) */
async function pickDays(pid: string) {
  const from = tid(`cell-${pid}-2026-07-20`)!, to = tid(`cell-${pid}-2026-07-21`)!
  ;(document as any).elementFromPoint = () => to
  await act(async () => {
    from.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 }))
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 }))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  ;(document as any).elementFromPoint = () => null
  expect(panel(), 'the premise: the panel for the picked days').not.toBeNull()
}
/** two boxes: AM, and remarks typed (his days empty, so the words have nowhere to go — they count) */
async function twoBoxes() {
  await press(tid('sel-portion-am'), 'AM')
  const box = panel()!.querySelector<HTMLTextAreaElement | HTMLInputElement>('[data-testid="sel-remarks"] textarea, [data-testid="sel-remarks"] input, textarea[data-testid="sel-remarks"], input[data-testid="sel-remarks"]')
  expect(box, 'the premise: the remarks box').not.toBeNull()
  await act(async () => { fireEvent.change(box!, { target: { value: 'Family trip' } }) })
  await settle()
  expect(warSheetCounts().some(c => c.boxes >= 2), 'the premise: two boxes').toBe(true)
}
const reason = () => panel()?.querySelector<HTMLTextAreaElement | HTMLInputElement>('[data-testid="sel-remarks"] textarea, [data-testid="sel-remarks"] input, textarea[data-testid="sel-remarks"], input[data-testid="sel-remarks"]')?.value ?? null
/** Hunter on the Leave War with an input of Ranger's filed (the newest step: it shows on the war, so its Undo stays there) */
async function warWithStep(): Promise<any> {
  await app('hunter')
  const x = await fileFor(PID.ranger, 'LL', '2026-07-27')
  await goLeaveWar()
  return x
}
const hasInput = (x: any) => INPUTS.some((r: any) => r.iid === x.iid)

describe('G1-4 (c) — the panel for picked days at Undo and Redo (his rule, card 154 part 1; D3413 137 A)', () => {
  it('two boxes in the panel, Undo of something else: the card under Undo naming "Selected days"; nothing taken, the panel as typed', async () => {
    const x = await warWithStep()
    await pickDays(man())
    await twoBoxes()
    await pressUndo()
    expect(cardSub()).toBe('Selected days')
    expect(discardStanding()?.at).toBe($('#undoBtn'))
    expect([hasInput(x), !!panel(), reason()]).toEqual([true, true, 'Family trip'])
  })
  it('Keep editing: the step not taken, the panel as typed', async () => {
    const x = await warWithStep()
    await pickDays(man())
    await twoBoxes()
    await pressUndo()
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), hasInput(x), !!panel(), reason()]).toEqual([null, true, true, 'Family trip'])
  })
  it('Discard: the step taken, the panel gone — and NOTHING WRITTEN AFTER IT (F2): no later step, the Redo offered, "Family trip" stored nowhere', async () => {
    const x = await warWithStep()
    await pickDays(man())
    await twoBoxes()
    await pressUndo()
    const n = _timelineEntries().length
    await press(tid('discard-go'), 'Discard')
    expect([card(), hasInput(x), !!panel()]).toEqual([null, false, false])
    expect(_timelineEntries().length, 'no step made after the Undo').toBe(n)
    expect(undoState().canRedo, 'the Redo of that Undo still offered').toBe(true)
    expect(storedAnywhere('Family trip'), 'the words discarded are stored nowhere').toEqual([])
  })
  it('(by hand — a press that hands a closer, as his D3442 reading 10 will) Discard: the closer never asked for the panel, nothing written after the step', async () => {
    const x = await warWithStep()
    await pickDays(man())
    await twoBoxes()
    const closed: string[] = []
    await act(async () => { undoPress('undo', () => { globalUndo(); notify() }, id => { closed.push(id) }) })
    await settle()
    expect(cardSub()).toBe('Selected days')
    const n = _timelineEntries().length
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), closed, _timelineEntries().length]).toEqual([false, [], n])
    expect(storedAnywhere('Family trip')).toEqual([])
  })
  it('(pin) one box: no card, the step taken, the panel gone (as today)', async () => {
    const x = await warWithStep()
    await pickDays(man())
    await press(tid('sel-portion-am'), 'AM')
    await pressUndo()
    expect([card(), hasInput(x), !!panel()]).toEqual([null, false, false])
  })
  it('(by hand — a belt) a step whose changes are all of the mission roles, the panel at two boxes: no card, the panel open as typed', async () => {
    await warWithStep()
    await pickDays(man())
    await twoBoxes()
    const step: any = { seq: 999101, id: 'g14-roles', label: 'x', scope: { module: 'insights' }, actor: { role: 'admin' }, contexts: [],
      forward: [{ collection: 'insights.role', id: 'r1', op: 'put', before: null, after: { side: 'red' } }],
      inverse: [{ collection: 'insights.role', id: 'r1', op: 'delete', before: { side: 'red' }, after: null }] }
    let r: string | null = 'unset'
    await act(async () => { r = _squadronRefusal(step, 'undo') })
    expect([r, card(), !!panel(), reason()]).toEqual([null, null, true, 'Family trip'])
  })
  it('Redo: undone with nothing open, the panel at two boxes, Redo: the card; Discard: the input back, the panel gone', async () => {
    const x = await warWithStep()
    await pressUndo()
    expect(hasInput(x), 'the premise: undone').toBe(false)
    await pickDays(man())
    await twoBoxes()
    await pressRedo()
    expect(cardSub()).toBe('Selected days')
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), !!panel()]).toEqual([true, false])
  })
})

describe('G1-4 (c) — the Events window\'s Undo is out of reach while the panel is open (pinned — the coordinator\'s fact, F3)', () => {
  it('the panel open, the Events window opened over it and an event deleted: the window is lifted above the panel (481) and the delete note with its Undo stays at 420 — under the window', async () => {
    await app('hunter')
    await goLeaveWar()
    await pickDays(man())
    await press(tid('settings-open'), 'the war\'s settings')
    await press(tid('settings-events'), 'Events…')
    const sheet = tid('events-sheet')
    expect(sheet, 'the premise: the Events window').not.toBeNull()
    expect(sheet!.className, 'lifted above the panel').toMatch(/\braised\b/)
    const del = document.querySelector<HTMLElement>('[data-testid^="evdel-"]')
    expect(del, 'the premise: an event to delete').not.toBeNull()
    await press(del, 'the event\'s ✕')
    await press(document.querySelector('[data-testid^="evdel-"].arm') ?? del, 'the ✕ again')
    expect(tid('events-undo-note'), 'the premise: the delete note with Undo').not.toBeNull()
    expect(!!panel(), 'the panel survives under the window').toBe(true)
    const SRC = join(__dirname, '..')
    const raised = /\.bidsheet\.raised\s*\{\s*z-index:\s*(\d+)/.exec(readFileSync(join(SRC, 'leavewar/ui/bidpicker.css'), 'utf8'))?.[1]
    const snack = /\.secdef-snack\{[^}]*z-index:(\d+)/.exec(readFileSync(join(SRC, 'ui/scheduler/08-windows-tools.css'), 'utf8'))?.[1]
    expect([Number(raised), Number(snack)], 'the window\'s layer and the note\'s').toEqual([481, 420])
  })
})

import { setCell, recordsAt } from '../leavewar/state/store'
import { LOG } from './log'
describe('N1 PROBE', () => {
  it('words, a turned till over days that HOLD a bid: what the Undo asks, and what is left', async () => {
    await warWithStep()
    const m = man()
    let ok = false
    await act(async () => { ok = setCell(m, '2026-07-20', 'LL', { remarks: 'Old' }) })
    await settle()
    const y = await fileFor(PID.ranger, 'OL', '2026-07-28')
    await settle()
    await pickDays(m)
    const box = panel()!.querySelector<HTMLTextAreaElement>('[data-testid="sel-remarks"]')!
    await act(async () => { fireEvent.change(box, { target: { value: 'Family trip' } }) })
    await press(tid('sel-till'), 'till')
    await settle()
    LOG('N1 bid placed', ok, 'counts', warSheetCounts())
    await pressUndo()
    LOG('N1 after Undo: card', !!card(), 'panel', !!panel(), 'step undone', !hasInput(y), 'bid', recordsAt(m, '2026-07-20').map((r: any) => [r.code, r.remarks, r.till]), 'stored', storedAnywhere('Family trip'))
  })
})
