// @vitest-environment jsdom
/* The side menu answers the keyboard (D1641–D1643): ☰ now shows on a desktop wherever the page names do not fit beside
   TALON, so Escape closes the menu and the keyboard goes back to ☰ (ui/Drawer.tsx). Whether ☰ is drawn, and the
   keyboard landing on the page you are on when ☰ is opened by keys, are the browser test's (e2e/topbar-names.spec.ts). */
import { afterAll, beforeAll, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, notify, setSession } from '../state/store'
import { CURPAGE, setPage } from '../state/view'
import { DRAWER, setDrawer } from './pops'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let root: Root, host: HTMLDivElement
const $ = (s: string) => host.querySelector(s) as HTMLElement | null
beforeAll(async () => {
  initStore(); accountsLoad()
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession(sessionFor(signIn('ad', 'a'))); setPage('viewsched'); notify() })
})
afterAll(async () => { await act(async () => root.unmount()); host.remove() })

it('Escape closes the side menu and puts the keyboard back on ☰; nothing else hears that Escape', async () => {
  $('#burger')!.focus()
  await act(async () => { $('#burger')!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
  expect(DRAWER).toBe(true)
  expect($('#drawer')!.className).toContain('open')
  let heard = 0
  const below = () => { heard++ }
  document.addEventListener('keydown', below)
  await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  document.removeEventListener('keydown', below)
  expect(DRAWER).toBe(false)
  expect($('#drawer')!.className).not.toContain('open')
  expect(document.activeElement).toBe($('#burger'))
  expect(heard, 'the menu took the Escape: nothing under it closes too').toBe(0)
})

it('a closed menu leaves Escape alone', async () => {
  await act(async () => { setDrawer(false); notify() })
  let heard = 0
  const below = () => { heard++ }
  document.addEventListener('keydown', below)
  await act(async () => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) })
  document.removeEventListener('keydown', below)
  expect(heard).toBe(1)
})

/* A CLICK BESIDE THE MENU IS THE SAME WAY OUT (the walk of 25 Dec 26): the press lands on the grey, which takes no keys, so they were on nothing
   once the menu had closed. The grey covers the whole screen, so no control under it is ever pressed by that click. */
const openMenu = async () => {
  await act(async () => { $('#burger')!.focus(); $('#burger')!.click() })
  expect(DRAWER, 'the premise: the menu is open').toBe(true)
}
const clickBeside = () => act(async () => { $('#drawer')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })) })
it('a click beside the menu closes it and puts the keyboard back on ☰', async () => {
  await openMenu()
  /* (what a browser does with the keys as the press goes down on the grey) */
  await act(async () => { (document.activeElement as HTMLElement).blur() })
  await clickBeside()
  expect([DRAWER, document.activeElement === $('#burger')]).toEqual([false, true])
})
it('...from a line of the menu the keyboard had reached, too', async () => {
  await openMenu()
  await act(async () => { $('#drawerNav a')!.focus() })
  await clickBeside()
  expect([DRAWER, document.activeElement === $('#burger')]).toEqual([false, true])
})
it('...but a control that has the keyboard by then keeps it', async () => {
  const other = document.body.appendChild(document.createElement('button'))
  await openMenu()
  await act(async () => { other.focus() })
  await clickBeside()
  expect([DRAWER, document.activeElement === other]).toEqual([false, true])
  other.remove()
})
/* A PAGE CHOSEN IN THE MENU IS A WAY OUT TOO (the walk of 25 Dec 26, on a desktop and by touch): the keys stood on the line pressed, which goes with
   the menu, so they were on nothing and the first Tab reached nothing either. They go to ☰, unless something has taken them for itself. */
const line = (p: string) => $(`#drawerNav a[data-page="${p}"]`)!
/* (what a browser does as the menu goes: a control no longer drawn loses the keys. jsdom draws nothing, so it is asked of the keys: never on a
   line of the closed menu) */
const keysOn = () => [DRAWER, document.activeElement === $('#burger')]
it('a page of the menu pressed: the menu closes and the keyboard goes back to ☰', async () => {
  await openMenu()
  await act(async () => { line('inputs').focus(); line('inputs').click() })
  expect([CURPAGE, ...keysOn()]).toEqual(['inputs', false, true])
})
it('...where the press left the keyboard on nothing, too', async () => {
  await openMenu()
  await act(async () => { (document.activeElement as HTMLElement).blur() })
  await act(async () => { line('quals').click() })
  expect([CURPAGE, ...keysOn()]).toEqual(['quals', false, true])
})
it.each(['Enter', ' '])('...chosen by the keyboard (%j), and that key presses nothing on ☰: the menu stays closed', async key => {
  await openMenu()
  const p = key === ' ' ? 'inputs' : 'viewsched'
  let mine = false
  await act(async () => { line(p).focus(); mine = !line(p).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })) })
  expect(mine, 'the key is spent on the line').toBe(true)
  expect([CURPAGE, ...keysOn()]).toEqual([p, false, true])
})
it('...and the page already shown', async () => {
  await openMenu()
  const on = CURPAGE
  await act(async () => { line(on).focus(); line(on).click() })
  expect([CURPAGE, ...keysOn()]).toEqual([on, false, true])
})
it('...and nothing scrolls for it', async () => {
  await openMenu()
  const how: any[] = [], b = $('#burger')!, real = b.focus
  b.focus = function (o?: FocusOptions) { how.push(o); real.call(b, o) }
  try { await act(async () => { line('quals').focus(); line('quals').click() }) } finally { b.focus = real }
  expect(how).toEqual([{ preventScroll: true }])
})
it('...but a control that has the keyboard by then keeps it', async () => {
  const other = document.body.appendChild(document.createElement('button'))
  await openMenu()
  await act(async () => { other.focus(); line('inputs').click() })
  expect([CURPAGE, DRAWER, document.activeElement === other]).toEqual(['inputs', false, true])
  other.remove()
})
