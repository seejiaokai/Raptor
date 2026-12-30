// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] IN THE WHOLE APP, by the windows themselves: Edit events says its refusal in its own red
   line and stays open with what was typed; Find and the ball editor read a label typed as a number; a chart stored
   with the brackets left off (the blank app) opens, and Edit events is reached and mends it. The engine's side of the
   three doors: trk-events-list.test.ts. */
import { afterAll, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { $, app, press, typeIn, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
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
async function editEvents(text: string) {
  if (!C.arrangeMode) await trkDo(() => C.toggleArrange())
  if (!$('#sylText')) await trkDo(() => C.openModal())
  await typeIn('#sylText', text); await press($('#sylSave'), 'Save')
}

it('Edit events, Find, the ball editor and the way back into a chart stored broken', async () => {
  await app('hunter'); await goTracker()
  const good = JSON.parse(JSON.stringify(C.SYL)), n = good.length, before = page()
  expect(before).toEqual({ board: true, bar: true, balls: n })
  const id = good[1].id, withB = (more: any) => JSON.stringify(good.map((e: any, i: number) => i === 1 ? { ...e, ...more } : e))

  /* 1. THE BLANK APP: one prerequisite typed without its brackets — refused in the window's red line, nothing changed */
  const typed = withB({ prereqs: good[0].id })
  await editEvents(typed)
  expect($('#sylErr')!.textContent).toBe('Event 1 needs id and type')
  expect(($('#sylText') as HTMLTextAreaElement).value, 'the window keeps what he typed').toBe(typed)
  expect(JSON.stringify(C.SYL)).toBe(JSON.stringify(good)); expect(C.sylDirty).toBe(false); expect($('#saveChanges'), '✓ Save changes is not lit').toBeNull()
  expect(page()).toEqual(before)

  /* 2. A LABEL TYPED AS A RECORD: refused the same way; it used to blank the app the moment Find listed the event */
  for (const l of [{}, { a: 1 }, ['x'], { toString: null }]) {
    await editEvents(withB({ label: l }))
    expect($('#sylErr')!.textContent, JSON.stringify(l)).toBe('Event 1 needs id and type')
    expect(JSON.stringify(C.SYL)).toBe(JSON.stringify(good))
  }
  await trkDo(() => C.closeModal())
  await act(async () => { ($('#hSearch') as any).focus() }); await typeIn('#hSearch', id)
  expect(page(), 'Find lists the event').toEqual(before)
  expect([...document.querySelectorAll('.findrow b')].map(b => b.textContent)).toContain(good[1].label || id)
  await typeIn('#hSearch', '')

  /* 3. A LABEL TYPED AS A NUMBER: taken as its text; Find shows it, and the ball editor's Save works, once */
  await editEvents(withB({ label: 12 }))
  expect($('#sylModal'), 'taken: the window closed').toBeNull()
  expect(C.byid[id].label).toBe('12')
  await act(async () => { ($('#hSearch') as any).focus() }); await typeIn('#hSearch', id)
  expect([...document.querySelectorAll('.findrow b')].map(b => b.textContent)).toContain('12')
  await typeIn('#hSearch', '')
  const steps = (window as any).__undoForTests().undo
  await trkDo(() => C.openEdit(id))
  expect(($('#edText') as HTMLInputElement).value).toBe('12')
  await press([...document.querySelectorAll('#editModal button')].find(b => /^Save/.test(b.textContent!.trim())) || null, 'the ball editor\'s Save')
  expect($('#editModal'), 'the ball editor closed').toBeNull()
  expect((window as any).__undoForTests().undo, 'one Undo step').toBe(steps + 1)
  /* put back, and saved */
  await act(async () => { expect(await C.saveSylText(JSON.stringify(good))).toBeNull(); await C.persistSyl() }); await settle()

  /* 4. A CHART STORED WITH THE BRACKETS LEFT OFF, as an older build's Edit events left it: the app opens */
  const defs = JSON.parse((await C.storedRecordForTests(SYLS)) || '{}'), s = C.curSylId()
  const broken = good.map((e: any, i: number) => i === 1 ? { ...e, prereqs: good[0].id } : e)
  defs[s] = broken
  await act(async () => { await C.storeRecordForTests(SYLS, JSON.stringify(defs)) }); await settle()
  await again()
  expect(page(), 'opened again: the chart is drawn').toEqual(before)
  expect(C.byid[id].prereqs, 'the event waits for the one he named').toEqual([good[0].id])
  /* Edit events is reached, shows the list, and its Save and ✓ Save changes store the mended chart */
  await trkDo(() => C.toggleArrange()); await trkDo(() => C.openModal())
  const shown = JSON.parse(($('#sylText') as HTMLTextAreaElement).value)
  expect(shown[1].prereqs).toEqual([good[0].id])
  await press($('#sylSave'), 'Save')
  expect($('#sylModal'), 'taken').toBeNull()
  await press($('#saveChanges'), '✓ Save changes'); await settle()
  expect(JSON.parse(await C.storedRecordForTests(SYLS))[s][1].prereqs, 'stored mended').toEqual([good[0].id])
  await again()
  expect(page(), 'opened once more').toEqual(before)
  expect(loose, 'no error left uncaught anywhere').toEqual([])
}, 170_000)
