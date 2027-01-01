// @vitest-environment jsdom
/* THE JUST-ADDED RING ON AN INPUT THAT CAME WHILE ANOTHER WEEK WAS OPEN (D4882; walk w4-a's 4-19, 2 Jan 27): the week opened within the
   six seconds shows it, for what is left of them. By the input's own window and the Board as drawn. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { del, file, FRI, inp, settle, span, undo } from '../test-support/ground-load-kit'
import { useMarksWorld } from '../test-support/marks-kit'
import { loadWeek, notify } from '../state/store'
import { FRESHADD, setBoardDay, setPage } from '../state/view'
import { commitInput, draftOf } from './inputedit'
import { App } from './App'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMarksWorld()
const HERE = '13/07/2026', NEXT = '20/07/2026', NEXT_THU = 10, NEXT_FRI = 11
let host: HTMLDivElement, root: Root
const page = async (wk: string, di: number) => {
  await act(async () => { loadWeek(wk); setPage('editsched'); setBoardDay(di); notify() })
  await act(async () => { await settle() })
}
const rings = () => [...host.querySelectorAll('#schedBoard .sb-fresh')].map(e => (e.querySelector('[data-bfld$=".prog"]') as HTMLInputElement).value)
const wait = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
beforeEach(async () => {
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<App />) }); await page(HERE, FRI); FRESHADD.clear()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: Date.now() })
})
afterEach(async () => { await act(async () => { root.unmount() }); vi.useRealTimers(); FRESHADD.clear(); host.remove() })

it('a new filing, and one moved there: ringed on the day opened, for what is left of the six seconds', async () => {
  await act(async () => { await file(['pike'], NEXT_FRI) }); await wait(2000); await page(NEXT, 4); expect(rings()).toEqual(['REVIEW'])
  await wait(3900); expect(rings()).toEqual(['REVIEW']); await wait(200); expect(rings()).toEqual([])
  await page(HERE, FRI); await act(async () => { await span(NEXT_THU) }); await wait(1000)
  await page(NEXT, 4); expect(rings()).toEqual([]); await page(NEXT, 3); expect(rings()).toEqual(['REVIEW'])
})
it('none once the six seconds are over', async () => {
  await act(async () => { await file(['pike'], NEXT_FRI) }); await wait(6100); await page(NEXT, 4); expect(rings()).toEqual([])
})
it('none for a new time, nor on a line taken back by Undo or deleted', async () => {
  await act(async () => { await file(['pike'], NEXT_FRI) }); await wait(6100)
  const r = inp(); await act(async () => { commitInput(r, { ...draftOf(r), sTime: '10:00', eTime: '11:00' } as any, ['pike']); await settle() }); expect([inp().s, inp().e]).toEqual([600, 660])
  await page(NEXT, 4); expect(rings()).toEqual([]); await page(HERE, FRI)
  await act(async () => { await span(NEXT_THU); await undo() }); await page(NEXT, 4); expect(rings()).toEqual([]); await page(HERE, FRI)
  await act(async () => { await span(NEXT_THU); await del() }); await page(NEXT, 3); expect(rings()).toEqual([])
})
it('the week turned away and back does not start the time again', async () => {
  await act(async () => { await file(['pike'], NEXT_FRI) }); await page(NEXT, 4); await wait(3000); await page(HERE, FRI); await page(NEXT, 4)
  expect(rings()).toEqual(['REVIEW']); await wait(3100); expect(rings()).toEqual([])
})
