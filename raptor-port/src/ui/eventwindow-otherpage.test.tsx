// @vitest-environment jsdom
/* THE EVENT WINDOW LEFT OPEN WHILE ANOTHER PAGE IS SHOWN, its days changed there in the Holidays form: what was made there is another event, and is kept */
import { act } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, goLeaveWar, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { CURPAGE, setPage } from '../state/view'
import { holidayAdd, holidayChange, saveEvent } from '../leavewar/state/store'
import { dayFacts, holidaysIn } from '../leavewar/sync'
import { commitNewInput } from './inputedit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })
const a = '2026-07-14', b = '2026-07-15', c = '2026-07-16'

it.each(['Delete', 'Save'])('%s: the public holiday made on the second day meanwhile stays', async how => {
  await app('hunter'); await goLeaveWar()
  await doing(() => { expect(saveEvent({ line: 0, date: a, scope: 'repeat', from: a, to: b, text: 'Camp', kind: 'free', was: null })).toEqual({ ok: true }) })
  await doing(() => { commitNewInput({ person: 'dice', type: 'Meeting', allday: true, half: '', start: c, end: c, sTime: '06:00', eTime: '18:00', remarks: '', sans: null, docIds: [] } as any) })
  await press(tid('settings-open')); await press(tid('settings-events')); await press(tid(`evedit-0-${a}`))
  await act(async () => { $('#undoBtn')!.focus() }); await press($('#undoBtn'))
  expect([CURPAGE, tid('event-sheet') !== null], 'the premise: another page, the window kept').toEqual(['inputs', true])
  await doing(() => {
    const h = holidaysIn(2026).find(x => x.name === 'Camp')!
    expect(holidayChange(h, { kind: 'off', name: h.name, from: a, to: a })).toEqual({ ok: true })
    expect(holidayAdd({ kind: 'ph', name: 'Camp', from: b, to: b })).toEqual({ ok: true })
  })
  expect([dayFacts(a).kind, dayFacts(b).kind]).toEqual(['off', 'ph'])
  await doing(() => setPage('leavewar'))
  /* (closed by then is right too: nothing is left to press) */
  if (tid('event-sheet')) {
    if (how === 'Save') await typeIn('[data-testid="event-text"]', 'Visit')
    await press(tid(how === 'Save' ? 'event-apply' : 'event-delete'))
  }
  expect(dayFacts(b).kind).toBe('ph')
})
