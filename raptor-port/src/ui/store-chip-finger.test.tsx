// @vitest-environment jsdom
/* [STORE-CHIP-FINGER] (his iPhone, 23 Dec 26: a tap on a lit TPOD left it lit and put the caret in the remark beside it).
   Safari gives a finger's tap to the nearest thing it knows as pressable, and a span the page listens for from above is
   not one; a real button is. No finger is felt here (e2e/geometry.spec.ts and the walk have one): what is held is that a
   store a press takes off is a button on both pages, and that nothing else about the press changed. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { storeBackend } from '../engine/hooks'
import { initStore, setSession, notify } from '../state/store'
import { armedKey } from '../state/view'
import { openScheduler, closeScheduler } from './board'
import { readSchedulerCss } from '../testing/scheduler-css'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let host: HTMLDivElement, root: Root
const mem: Record<string, string> = {}
const $ = (s: string) => document.querySelector(s) as HTMLElement
const $$ = (s: string) => [...document.querySelectorAll(s)] as HTMLElement[]
const press = (el: HTMLElement) => act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
const jet = () => (DAYS as any)[0].waves[0].formations[0].aircraft[0]
const RULES = [...readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1]!.trim(), body: m[2]! }))
const PAGES = [['Edit Schedule', '#eWeek'], ['the Scheduler Board', '#sbBoard']] as const

beforeAll(async () => {
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  initStore()
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await press($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')!)
})
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })

describe.each(PAGES)('a lit store on %s', (name, at) => {
  const on = async () => {
    await act(async () => { jet().opts = { ...jet().opts, tpod: true, tk2: true }; if (name !== 'Edit Schedule') openScheduler(0); else closeScheduler(); notify() })
    return $(`${at} [data-store="0.0.0.0.tpod"]`)
  }
  it('every one is a real button, which a finger\'s tap lands on', async () => {
    await on()
    const chips = $$(`${at} [data-store]`)
    expect(chips.length).toBeGreaterThan(1)
    expect(chips.filter(c => !(c instanceof HTMLButtonElement) || c.type !== 'button').map(c => c.outerHTML)).toEqual([])
  })
  it('a press takes that store off and leaves the others', async () => {
    await press(await on())
    expect([jet().opts.tpod, jet().opts.tk2]).toEqual([false, true])
    expect($(`${at} [data-store="0.0.0.0.tpod"]`)).toBeNull()
  })
  it('as before: with History on its gold dot sits outside its corner, never over its letters (D339, D345)', async () => {
    const chip = await on()
    chip.setAttribute('data-histdot', '')
    const dots = RULES.filter(r => r.sel.includes('[data-histdot]'))
    const outside = dots.filter(r => /right:-6px/.test(r.body)), noInside = dots.filter(r => /background-image:none/.test(r.body))
    expect([outside.length, noInside.length]).toEqual([1, 1])
    expect(chip.matches(outside[0]!.sel.replace('::before', '')), 'the dot outside').toBe(true)
    expect(chip.matches(noInside[0]!.sel), 'none inside').toBe(true)
    chip.removeAttribute('data-histdot')
  })
  it('as before: the Tab key does not stop on it, and a lit name is let go by the press', async () => {
    const chip = await on()
    expect(chip.tabIndex).toBe(-1)
    const puck = $(`${at} .puck[data-person]`)
    await press(puck)
    const lit = () => $$(`${at} .puck.hl, ${at} .puck.lit, ${at} .puck.sel`).length
    const before = lit()
    expect(before, 'a name is lit').toBeGreaterThan(0)
    await press($(`${at} [data-store="0.0.0.0.tpod"]`))
    expect(lit(), 'none lit after the press').toBe(0)
  })
})

it('the board: every empty "+" of a sim row is a real button, and a press arms that seat', async () => {
  await act(async () => { openScheduler(0); notify() })
  const at = '#sbBoard .sb-slot.empty[data-slot^="s:"]', all = $$(at)
  expect(all.length).toBeGreaterThan(1)
  expect(all.filter(b => !(b instanceof HTMLButtonElement) || b.type !== 'button' || b.tabIndex !== -1).map(b => b.outerHTML)).toEqual([])
  const key = all[0]!.dataset.slot!
  await press(all[0]!)
  expect(armedKey()).toBe(key)
  await press($(`#sbBoard .sb-slot.empty[data-slot="${key}"]`))
  expect(armedKey()).toBeFalsy()
})

it('the "+" as a button keeps the room its other rules give it: 3px were lost while it set a padding of its own', () => {
  const own = RULES.filter(r => r.sel === 'button.sb-slot')
  expect(own.length).toBe(1)
  expect(own[0]!.body).not.toMatch(/padding|height|width/)
})

it('a page that is only read shows the stores as words, not buttons', async () => {
  await act(async () => { closeScheduler(); jet().opts.tpod = true; notify() })
  await press($$('.nav a[data-page]').find(a => a.dataset.page === 'viewsched')!)
  expect($$('#vWeek .stchip.on').length).toBeGreaterThan(0)
  expect($$('#vWeek button.stchip, #vWeek [data-store]')).toEqual([])
})
