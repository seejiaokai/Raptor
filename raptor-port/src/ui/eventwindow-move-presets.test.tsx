// @vitest-environment jsdom
/* THE WAITING MOVE KEEPS TO THE EVENT PICKED (his D4993; the plan's part A, 2027-01-02-event-window-asks-plan-2.md): "EDIT PRESETS" used while it waits on an event named by a preset.
   The other roads: the eventwindow-move-*.test.tsx beside this one. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { press, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { MOVING, a, camp, ended, gear, goesOn, named, on, up } from '../test-support/eventwindow-move-kit'
import { getState } from '../leavewar/state/store'

withThird()
afterEach(ended)

const save = () => press(tid('event-apply'))
/* (an event named by a preset takes its kind from it: stored with neither kind nor letters) */
describe('“Edit presets”, the event picked named by one', () => {
  const at = (n: string) => getState().eventDefs.findIndex(x => x.name === n)
  const ways: [string, () => Promise<void>][] = [
    ['“Move…” with nothing changed', async () => { await camp(false); await press(tid(`event-quick-${at('PH')}`)); await named(''); await save(); await press(tid(`event-0-${a}`)); await press(tid('event-peek-edit')); await press(tid('event-move')) }],
    ['“Save and move”', async () => { await camp(false); await press(tid(`event-quick-${at('PH')}`)); await named(''); await press(tid('event-move')); await press(tid('event-move-save')) }],
  ]
  const blur = async (id: string, v: string) => { const b = tid(id) as HTMLInputElement; await typeIn(`[data-testid="${id}"]`, v); await act(async () => { fireEvent.blur(b) }); await settle() }
  describe.each(ways)('%s', (_way, wait) => {
    it.each<[string, (i: number) => Promise<void>]>([
      ['renamed', i => blur(`evtype-name-${i}`, 'HOLS')], ['removed', i => press(tid(`evtype-del-${i}`))], ['its kind changed', i => press(tid(`evtype-kind-${i}-work`))],
    ])('the preset %s: the event keeps its name, and it is the one moved', async (_what, change) => {
      await wait(); expect([up(), on(a)?.[0]]).toEqual([MOVING, 'PH']); await gear('settings-events'); await press(tid('events-presets')); await change(at('PH')); await press(tid('types-done'))
      const kind = on(a)![1] as string | null; await goesOn('PH', kind)
    })
  })
})
