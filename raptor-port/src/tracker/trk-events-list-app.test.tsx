// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] IN THE WHOLE APP, by the File menu's Import: a file it cannot file is refused with the page
   as it was; Find and the ball editor read a label given as a record or a number; a chart stored with the brackets left
   off (the blank app) opens, and is mended by ✓ Save changes and by Import. (The window where a chart was typed is gone:
   his D4822.) The engine's side of the two doors: trk-events-list.test.ts. */
import { afterAll, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { $, app, press, typeIn, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { addEvent, putEvents } from '../test-support/trk-put-events'
import * as F from './app/fileFormat.js'
import { App } from '../ui/App'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
/* an error nobody caught is a blank page in the browser: none may be left */
const loose: string[] = [], onLoose = (e: any) => { loose.push(String(e?.message || e).slice(0, 160)) }
process.on('unhandledRejection', onLoose); process.on('uncaughtException', onLoose)
afterAll(() => { process.off('unhandledRejection', onLoose); process.off('uncaughtException', onLoose) })
const page = () => ({ board: !!$('#page-tracker #board'), bar: !!$('#hSearch'), balls: document.querySelectorAll('#flowSvg .ball').length })
const SYLS = 'v3:master:syls'
/* the app closed and opened again on what is stored */
async function again() {
  cleanup(); document.body.innerHTML = ''; C.resetInitForTests(); await C.rehydrateForTests()
  render(createElement(App)); await settle(); await act(async () => { await new Promise(x => setTimeout(x, 200)) })
  await goTracker()
}
/* the chart on screen given these events by the File menu's Import; what the app said, in order */
async function put(events: any[]) { let said: string[] = []; await act(async () => { said = await putEvents(C, F, events) }); await settle(); return said.join('\n') }

it('Import, Find, the ball editor and the way back into a chart stored broken', async () => {
  await app('hunter'); await goTracker()
  const good = structuredClone(C.SYL), n = good.length, before = page()
  expect(before).toEqual({ board: true, bar: true, balls: n })
  const id = good[1].id, withB = (more: any) => good.map((e: any, i: number) => i === 1 ? { ...e, ...more } : e)

  /* 1. THE BLANK APP: one prerequisite written without its brackets — refused, told at its event, nothing changed */
  const stored = await C.storedRecordForTests(SYLS)
  expect(await put(withB({ prereqs: good[0].id }))).toContain('lists a bad prerequisite on ' + id + ', so it has not been opened.')
  expect(JSON.stringify(C.SYL)).toBe(JSON.stringify(good)); expect(await C.storedRecordForTests(SYLS)).toBe(stored); expect(C.sylDirty).toBe(false); expect($('#saveChanges'), '✓ Save changes is not lit').toBeNull()
  expect(page()).toEqual(before)

  /* 2. A LABEL THAT IS A RECORD: it used to blank the app the moment Find listed the event; now it is left off the screen, so Find names the event by its code */
  const find = async (words: string) => {
    await act(async () => { ($('#hSearch') as any).focus() }); await typeIn('#hSearch', id)
    expect(page(), 'Find lists the event').toEqual(before)
    expect([...document.querySelectorAll('.findrow b')].map(b => b.textContent)).toContain(words)
    await typeIn('#hSearch', '')
  }
  await find(good[1].label || id)
  for (const l of [{}, { a: 1 }, ['x'], { toString: null }]) {
    expect(await put(withB({ label: l })), JSON.stringify(l)).toMatch(/Brought in/)
    expect(C.byid[id].label, JSON.stringify(l)).toBeUndefined(); expect(page()).toEqual(before); await find(id)
  }

  /* 3. A LABEL THAT IS A NUMBER: taken as its text; Find shows it, and the ball editor's Save works, once */
  expect(await put(withB({ label: 12 }))).toMatch(/Brought in/)
  expect(C.byid[id].label).toBe('12')
  await find('12')
  await trkDo(() => C.toggleArrange())
  const steps = (window as any).__undoForTests().undo
  await trkDo(() => C.openEdit(id))
  expect(($('#edText') as HTMLInputElement).value).toBe('12')
  await press([...document.querySelectorAll('#editModal button')].find(b => /^Save/.test(b.textContent!.trim())) || null, 'the ball editor\'s Save')
  expect($('#editModal'), 'the ball editor closed').toBeNull()
  expect((window as any).__undoForTests().undo, 'one Undo step').toBe(steps + 1)
  /* put back, and saved */
  await trkDo(() => C.toggleArrange()); await press($('#saveChanges'), '✓ Save changes'); await settle(); expect(C.sylDirty).toBe(false)
  expect(await put(good)).toMatch(/Brought in/)

  /* 4. A CHART STORED WITH THE BRACKETS LEFT OFF, as an older build's window left it: the app opens */
  const defs = JSON.parse((await C.storedRecordForTests(SYLS)) || '{}'), s = C.curSylId()
  const broken = good.map((e: any, i: number) => i === 1 ? { ...e, prereqs: good[0].id } : e)
  defs[s] = broken
  await act(async () => { await C.storeRecordForTests(SYLS, JSON.stringify(defs)) }); await settle()
  await again()
  expect(page(), 'opened again: the chart is drawn').toEqual(before)
  expect(C.byid[id].prereqs, 'the event waits for the one he named').toEqual([good[0].id])
  /* an edit of his own and ✓ Save changes store the chart as the app holds it, that one mended with it */
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ZZ-NEW') }); await settle(); await trkDo(() => C.toggleArrange())
  await press($('#saveChanges'), '✓ Save changes'); await settle()
  expect(JSON.parse(await C.storedRecordForTests(SYLS))[s][1].prereqs, 'stored mended').toEqual([good[0].id])
  await again()
  expect(page(), 'opened once more').toEqual({ ...before, balls: n + 1 })
  /* …and so does the file mended, brought in over it */
  await act(async () => { await C.storeRecordForTests(SYLS, JSON.stringify(defs)) }); await settle(); await again()
  expect(await put(withB({ prereqs: [good[0].id] }))).toMatch(/Brought in/); await again()
  expect(C.byid[id].prereqs).toEqual([good[0].id]); expect(page()).toEqual(before)
  expect(loose, 'no error left uncaught anywhere').toEqual([])
}, 170_000)
