/* THE GUARD RAIL'S UNDO TESTS — WHAT THEY SHARE SINCE UNDO REACHES ONLY THE SQUADRON PICKED (chat 596, 25 Dec 26; the plan
   docs/superpowers/plans/2026-12-25-undo-by-squadron-plan.md; his D2593, D4248, D4249). Read by ui/msq-guard-doors-undo,
   -discard-undo, -drops and ui/msq-kr-fullcheck. A plain .ts file on purpose, as test-support/msq-guard-testkit.ts is.

   Two presses these files were built on are gone: "+ New squadron" undone with the new squadron picked (row 21), and Ranger's
   own 142 leave undone from 149 (row 13). Each step now waits on 142, where he made it. So:
   - what a person can still press is pressed: the addition is undone on 142 (saberMakes151, row151With);
   - the guard's code for a step that would change the squadron in view (state/undo-wire.ts squadronRefusal, snapView) is kept
     as a belt that no press reaches, and is asked by its own test doors, of the REAL step he made (askHook). */
import { expect } from 'vitest'
import type { UndoEntry } from '../undo/types'
import { _timelineEntries, undoState } from '../undo/timeline'
import { _snapView, _squadronRefusal, withAnswer } from '../state/undo-wire'
import { units, unitsLoad } from '../state/units'
import { CURPAGE } from '../state/view'
import { UNIT } from '../engine/unitview'
import { NEW_PLACE } from '../ui/squadrons-model'
import { PID } from './msq-world'
import { $, app, doing, goAdmin, press, topPick, typeIn } from './msq-guard-testkit'
import { fileFor, hasUnit } from './msq-guard-drops-kit'

/** the grey arrows' words for a step of his that waits on 142 (his D4248) */
export const UNDO_WAITS = 'Pick 142 to undo your last change there.'
export const REDO_WAITS = 'Pick 142 to redo what you undid there.'

/** the newest step on the Undo list that wrote this record */
export function stepOf(id: string): UndoEntry {
  const e = [..._timelineEntries()].reverse().find(s => s.forward.some(c => String(c.id) === id))
  expect(e, `the premise: a step that wrote ${id}`).toBeTruthy()
  return e!
}
/** the step of "+ New squadron" that added `unit` */
export const addedStep = (unit: string): UndoEntry => stepOf('unit:' + unit)
/** the Undo list as it stands: each step, and whether it is undone */
export const undoList = (): string[] => _timelineEntries().map(e => `${e.seq}:${e.label}:${e.undone ? 'undone' : 'done'}`)

/** Saber makes 151 by "+ New squadron" on Admin → Squadrons, saved by its own Save; 142 still picked. Its id */
export async function saberMakes151(): Promise<string> {
  await app('saber')
  await goAdmin('Squadrons')
  await press($('#sqNew'), '+ New squadron')
  await typeIn('#sqNewNum', '151')
  const admin = [...document.querySelectorAll<HTMLOptionElement>('#sqNewAdmin option')].find(o => o.value)
  expect(admin, 'the premise: a first admin to pick').toBeTruthy()
  await typeIn('#sqNewAdmin', admin!.value)
  await press($('#sqNewSave'), 'Save')
  unitsLoad()
  const made = units().find(u => u.num === '151')
  expect(made, 'the premise: 151 made').toBeTruthy()
  expect([UNIT, undoState().canUndo], 'the premise: 142 picked, and "+ New squadron" his next Undo there').toEqual(['u142', true])
  return made!.id
}
/** `unit`'s own row on Admin → Squadrons (142 picked), a new place picked in it and, for two boxes, its name typed: the one
 *  form the Undo of "+ New squadron" closes on 142, where it is pressed, since the squadron it is about goes */
export const PLACE_TYPED = 'Far base'
export async function row151With(unit: string, boxes: 1 | 2) {
  await press($(`#sqList [data-unit="${unit}"] .acc-tap`), 'its row on Admin → Squadrons')
  await typeIn('#sqPlace', NEW_PLACE)
  if (boxes === 2) {
    await doing(() => { $('#sqPlaceName')!.focus() })
    await typeIn('#sqPlaceName', PLACE_TYPED)
  }
  expect(row151(unit), 'the premise: the row open, as typed').toEqual(boxes === 2 ? ROW_TYPED : { place: NEW_PLACE, name: '' })
}
/** that row as it stands; null once closed */
export const row151 = (unit: string) => ($(`[data-moving="${unit}"]`)
  ? { place: ($('#sqPlace') as HTMLSelectElement).value, name: ($('#sqPlaceName') as HTMLInputElement | null)?.value ?? null } : null)
export const ROW_TYPED = { place: NEW_PLACE, name: PLACE_TYPED }

/** with 151 picked, the top bar's Undo is grey, says where the addition waits, and a press takes nothing (his D4249) */
export async function greyUndoOn151(unit: string) {
  const b = $('#undoBtn') as HTMLButtonElement
  expect([b?.disabled, b?.title], 'grey, and it points back to 142').toEqual([true, UNDO_WAITS])
  const list = undoList()
  await press(b, 'the grey Undo')
  expect([hasUnit(unit), UNIT], 'nothing taken, nothing moved').toEqual([true, unit])
  expect(undoList(), 'the Undo list as it was').toEqual(list)
}

/** Ranger, 142's member with View of 149, with his own leave filed on 142 and 149 picked: the leave waits on 142 (his D2593).
 *  `first` files another input of his before it, and hands it back too */
export async function rangerOn149(first = false): Promise<{ leave: any; other: any; step: UndoEntry }> {
  await app('ranger')
  const other = first ? await fileFor(PID.ranger, 'LL', '2026-07-29') : null
  const leave = await fileFor(PID.ranger, 'LL', '2026-07-27')
  const step = stepOf(String(leave.iid))
  await topPick('u149')
  expect([UNIT, CURPAGE], 'the premise: 149\'s View-only Sched').toEqual(['u149', 'viewsched'])
  expect([undoState().canUndo, undoState().undoWhy], 'the premise: his leave waits on 142').toEqual([false, UNDO_WAITS])
  return { leave, other, step }
}

/** THE BELT: the Undo's own hook asked of a step, in the engine's order (undo/timeline.ts globalUndo): the hook, then, where it
 *  lets the step through and `land` is set, the landing, then `write` (a stand-in for the step's writes), then the notify the
 *  landing runs on. The step itself is not taken: no press can. `answer`: the forms he answered Discard for, as the press's
 *  re-run carries them. Hands back what the hook said: null, let through; else why not */
export async function askHook(step: UndoEntry, dir: 'undo' | 'redo' = 'undo', o: { answer?: string[]; land?: boolean; write?: () => void } = {}): Promise<string | null> {
  let said: string | null = 'never asked'
  const ask = () => {
    said = _squadronRefusal(step, dir)
    if (said != null || !o.land) return
    _snapView(step, dir)
    o.write?.()
  }
  await doing(() => { if (o.answer) withAnswer({ entry: step, dir, forms: o.answer }, ask); else ask() })
  return said
}
