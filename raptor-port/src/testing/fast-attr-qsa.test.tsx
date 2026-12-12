// @vitest-environment jsdom
/* THE PROOF THAT THE TESTS' FASTER ATTRIBUTE SEARCH CHANGES NO TEST'S MEANING ([TEST-DIET], D3905 — src/testing/
   fast-attr-qsa.ts). On the real App's pages — Edit Schedule's week, the Scheduler Board open, View-only Sched — every
   search the after-paint pass makes, and the shapes around them, is answered both ways, the walk and jsdom's own
   engine, and must give the same elements in the same order. Every other selector shape is left to jsdom. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from '../ui/App'
import { initStore, setSession, notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { openScheduler, closeScheduler } from '../ui/board'
import { fastParts, jsdomQsa, walkAll } from './fast-attr-qsa'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

describe('which selectors the walk answers', () => {
  it('only bare attribute shapes, comma-separated, with at most an id ancestor and a tag', () => {
    expect(fastParts('[data-warnkey]')).toEqual([{ id: null, tag: null, attr: 'data-warnkey' }])
    expect(fastParts('[data-slot],[data-fill]')).toHaveLength(2)
    expect(fastParts('#eWeek [data-txt], #schedBoard input[data-bfld]')).toEqual([
      { id: 'eWeek', tag: null, attr: 'data-txt' }, { id: 'schedBoard', tag: 'input', attr: 'data-bfld' }])
    for (const other of ['.puck[data-person]', '[data-slot="1"]', '#eWeek > [data-txt]', '[data-a] [data-b]', 'div',
      ':scope > [data-x]', '[data-x]:not(.y)', '#a #b [data-x]', '']) expect(fastParts(other), other).toBeNull()
  })
})

let host: HTMLDivElement, root: Root
beforeAll(async () => {
  initStore(); HOOKS.isPhone = () => false
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
}, 60_000)
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })

const SELS = ['[data-warnkey]', '[data-slot],[data-fill]', '[data-inpseat]', '#eWeek [data-txt], #schedBoard input[data-bfld]',
  '[data-bfld]', '[data-txt]', '[data-person]', '#vWeek [data-txt]', '#eWeek input[data-txt]', '[data-day],[data-slot]']
const same = (label: string) => {
  let seen = 0
  const roots: (Document | Element)[] = [document, ...[...document.querySelectorAll('.day, #schedBoard, .sb-boardwrap')].slice(0, 6)]
  for (const r of roots) for (const s of SELS) {
    const slow = jsdomQsa(r, s), fast = walkAll(r, fastParts(s)!)
    expect(fast.length, `${label}: "${s}" count`).toBe(slow.length)
    expect(fast.every((e, i) => e === slow[i]), `${label}: "${s}" same elements, same order`).toBe(true)
    seen += slow.length
  }
  expect(seen, `${label}: the page has what the searches look for`).toBeGreaterThan(100)
}
const goto = async (p: string) => {
  const a = [...document.querySelectorAll('.nav a[data-page]')].find(x => (x as HTMLElement).dataset.page === p) as HTMLElement
  await act(async () => { a.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}

describe('the walk answers exactly as jsdom does, on the real pages', () => {
  it('Edit Schedule, the week', async () => { await goto('editsched'); same('Edit Schedule') })
  it('Edit Schedule, the Scheduler Board open', async () => {
    await act(async () => { openScheduler(0); notify() }); same('the board')
    await act(async () => { closeScheduler(); notify() })
  })
  it('View-only Sched', async () => { await goto('viewsched'); same('View-only Sched') })
  it('the installed search hands back the walk\'s answer, with item()', async () => {
    await goto('editsched')
    const got = document.querySelectorAll('[data-slot],[data-fill]') as any
    expect(Array.isArray(got), 'answered by the walk').toBe(true)
    expect(got.item(0)).toBe(jsdomQsa(document, '[data-slot],[data-fill]')[0])
    expect(document.querySelectorAll('.puck[data-person]') instanceof NodeList, 'any other shape left to jsdom').toBe(true)
  })
})
