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
import { withThird, PID } from '../test-support/msq-world'
import { INPUTS, tillShown } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { homeOn, todayIso } from '../state/units'
import { _timelineEntries, undoState, globalUndo } from '../undo/timeline'
import { notify } from '../state/store'
import { _squadronRefusal, undoPress } from '../state/undo-wire'
import { warSheetCounts } from '../state/guard'
import { placeApproved, recordsAt, setCell } from '../leavewar/state/store'
import { docGet, rowDocIds } from '../state/docs'
import { setPage } from '../state/view'
import { leaveInputsAt } from '../leavewar/sync'
import { discardStanding } from './discard'
import { standsAt } from './layers'
import { $, tid, app, doing, typeIn, press, settle, guardTeardown, goLeaveWar } from '../test-support/msq-guard-testkit'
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

// D3413, D3613. The ordinary close keeps these edits. A restore cannot write them.
async function overBid(edit: 'both' | 'remark' | 'file' = 'both', redo = false) {
  await app('hunter')
  await goLeaveWar()
  const pid = man()
  const day = '2026-07-20'
  await doing(() => { expect(setCell(pid, day, 'LL', { remarks: 'Old' })).toBe(true) })
  const x = await fileFor(PID.ranger, 'LL', '2026-07-27')
  const n = _timelineEntries().length
  if (redo) await pressUndo()
  expect(hasInput(x)).toBe(!redo)
  await pickDays(pid)
  if (edit === 'file') {
    const input = tid('sel-doc-row')!.querySelector('input[type=file]')!
    await doing(() => { fireEvent.change(input, { target: { files: [new File(['pdf'], 'trip.pdf', { type: 'application/pdf' })] } }) })
  } else {
    await typeIn('[data-testid="sel-remarks"]', 'Family trip')
    if (edit === 'both') await press(tid('sel-till'))
  }
  expect(warSheetCounts().map(c => c.boxes)).toEqual([0])
  function check(open: boolean, filed: boolean, savedFile = false) {
    const bid = recordsAt(pid, day).find(r => r.kind === 'request')!
    expect([bid.remarks, bid.till, rowDocIds(bid).map(id => docGet(id)?.name)]).toEqual(['Old', undefined, savedFile ? ['trip.pdf'] : []])
    expect([!!panel(), hasInput(x), _timelineEntries().slice(n).map(e => e.type)]).toEqual([open, filed, savedFile ? ['lw.reqmeta'] : []])
    expect(_timelineEntries()).toHaveLength(n + Number(savedFile))
  }
  check(true, !redo)
  return check
}

it('T-B1 Undo counts the remark and till it would drop over a bid', async () => {
  const check = await overBid()
  await pressUndo()
  expect(cardSub()).toBe('Selected days')
  expect(discardStanding()?.at).toBe($('#undoBtn'))
  check(true, true)
})

it('T-B2 Keep editing preserves both edits, Discard restores without writing and leaves Redo', async () => {
  const check = await overBid()
  await pressUndo()
  await press(tid('discard-stay'), 'Keep editing')
  expect([card(), reason(), (tid('sel-till') as HTMLInputElement).checked]).toEqual([null, 'Family trip', false])
  check(true, true)
  await pressUndo()
  await press(tid('discard-go'), 'Discard')
  check(false, false)
  expect(storedAnywhere('Family trip')).toEqual([])
  expect(undoState().canRedo).toBe(true)
  await pressRedo()
  check(false, true)
})

it('T-B3 Redo also asks before dropping the remark and till', async () => {
  const check = await overBid('both', true)
  await pressRedo()
  expect(cardSub()).toBe('Selected days')
  check(true, false)
  await press(tid('discard-go'))
  check(false, true)
  expect(storedAnywhere('Family trip')).toEqual([])
})

it('T-B4 D3613 a remark alone goes quietly with the restore', async () => {
  const check = await overBid('remark')
  await pressUndo()
  expect(card()).toBeNull()
  check(false, false)
  expect(storedAnywhere('Family trip')).toEqual([])
  expect(undoState().canRedo).toBe(true)
})

it('T-B5 a file alone asks at Undo, Keep editing then close saves it once', async () => {
  const check = await overBid('file')
  await pressUndo()
  expect(cardSub()).toBe('Selected days')
  await press(tid('discard-stay'))
  check(true, true)
  await press(tid('sel-cancel'))
  expect(card()).toBeNull()
  check(false, true, true)
})

it('T-B6 Undo from Inputs asks about the hidden panel too', async () => {
  const check = await overBid()
  await doing(() => { setPage('inputs') })
  await pressUndo()
  expect(cardSub()).toBe('Selected days')
  check(true, true)
  await press(tid('discard-go'))
  check(false, false)
  expect(storedAnywhere('Family trip')).toEqual([])
})

it('D4240 Undo of the partial fill asks only about edits made after that fill', async () => {
  await app('hunter')
  await goLeaveWar()
  const pid = man()
  const day = '2026-07-20'
  await doing(() => { expect(placeApproved([{ personId: pid, date: day }], 'LL', { remarks: 'Old' }).approved).toBe(1) })
  await pickDays(pid)
  await typeIn('[data-testid="sel-remarks"]', 'Family trip')
  await press(tid('sel-till'))
  if (tid('sel-approve-tick')?.getAttribute('aria-checked') === 'true') await press(tid('sel-approve-tick'))
  const n = _timelineEntries().length
  await doing(() => { fireEvent.click(tid('sel-OL')!) })
  const saved = () => {
    const leave = leaveInputsAt(pid, day).find(r => r.lw)!
    const bid = recordsAt(pid, '2026-07-21').find(r => r.kind === 'request')
    return [leave.remarks, tillShown(leave), rowDocIds(leave), bid?.remarks, bid?.till, rowDocIds(bid)]
  }
  const filled = ['Family trip', false, [], 'Family trip', false, []]
  expect(saved()).toEqual(filled)
  expect(panel()).not.toBeNull()
  await typeIn('[data-testid="sel-remarks"]', 'Changed again')
  await press(tid('sel-till'))
  await pressUndo()
  expect(cardSub()).toBe('Selected days')
  await press(tid('discard-stay'))
  expect(reason()).toBe('Changed again')
  expect(saved()).toEqual(filled)
  await typeIn('[data-testid="sel-remarks"]', 'Family trip')
  await press(tid('sel-till'))
  await pressUndo()
  expect([card(), panel()]).toEqual([null, null])
  expect(saved()).toEqual(['Old', true, [], undefined, undefined, []])
  await pressRedo()
  expect(saved()).toEqual(filled)
  expect(_timelineEntries().slice(n).map(e => e.type)).toEqual(['lw.edit'])
})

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

/* TURNED OVER 23 Dec 26 (the Escape redesign; D2112, D4258: what opened last is in front). Until then this case pinned the opposite: the window was
   lifted to 481 over the panel and the note stayed at 420, under it, its Undo out of reach. */
describe('G1-4 (c) — the Events window\'s Undo is in reach with the panel open, as it is without it', () => {
  it('the panel open, the Events window opened over it and an event deleted: each is drawn over the one before, the note with its Undo on top, and a press on Undo brings the event back', async () => {
    await app('hunter')
    await goLeaveWar()
    await pickDays(man())
    await press(tid('settings-open'), 'the war\'s settings')
    await press(tid('settings-events'), 'Events…')
    const sheet = tid('events-sheet')
    expect(sheet, 'the premise: the Events window').not.toBeNull()
    expect(standsAt(sheet!), 'drawn above the panel').toBeGreaterThan(standsAt(panel()!)!)
    const del = document.querySelector<HTMLElement>('[data-testid^="evdel-"]')
    expect(del, 'the premise: an event to delete').not.toBeNull()
    await press(del, 'the event\'s ✕')
    await press(document.querySelector('[data-testid^="evdel-"].arm') ?? del, 'the ✕ again')
    expect(tid('events-undo-note'), 'the premise: the delete note with Undo').not.toBeNull()
    expect(!!panel(), 'the panel survives under the window').toBe(true)
    expect(standsAt(tid('events-undo-note')!), 'the note over the window').toBeGreaterThan(standsAt(tid('events-sheet')!)!)
    const id = del!.dataset.testid!
    expect(tid(id), 'the premise: the event is gone').toBeNull()
    await press(tid('events-undo'), 'Undo')
    expect(tid(id), 'the event is back').not.toBeNull()
  })
})
