// @vitest-environment jsdom
/* [SAVEFAIL-SWITCH-SIGNIN] — THE ?savefail TEST SWITCH GETS PAST SIGN-IN AGAIN (his D1666, 5 Nov 26: "in the one tab
   opened with it every save is refused, so the 'Not saved' band, its Retry and the pass's 'Not sent yet' can be seen on
   his own iPhone"; D2205 M2, D2322: a sign-in is held while the last change on the page has not saved).
   THE FAULT, AS MEASURED (5 Dec 26): on a browser that has never opened the app the boot writes its whole first world,
   and the saver sends a write 300 ms after it is made; main.tsx switched the refusal on the moment the boot returned,
   so the boot's OWN write was refused, the saver read "failed" before anyone had signed in, and the sign-in — which
   waits for a save still waiting — was held for good: "Signing in…". Nobody's change was waiting; the switch had
   refused the app's own start. (A browser that had opened the app before writes nothing at its boot and was not
   caught.) The switch now starts refusing only once the boot's own writes have landed (storage/boot.ts armSaveFail).
   This file is the app's real boot, on a browser store opened with the switch, then the sign-in card:
   - the boot's own writes land, nothing waits, and the sign-in completes;
   - a change made after it is refused, so the band's state ("failed") shows — the switch still does its job;
   - AS IT STANDS, pinned: after a refused change, signing out and in again on the same page is held by D2205 M2 with
     its "not saved yet" line, and under the switch that save can never land — a reload of the link is the way back in.
     Whether the switch should let that second sign-in through is a question put to the owner; not changed here.
   With the switch OFF nothing here changes: the hold itself is pinned by ui/signin-hold.test.tsx. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { bootApp } from './boot'
import { armSaveFail, chooseBackend } from './storage/boot'
import { watchSaves, saveSettling, saveRefused } from './storage/savewait'
import type { Postman } from './storage/postman'
import type { Whiteboard } from './storage/whiteboard'
import { Login } from './ui/Login'
import { logOut, setReloadSeam } from './ui/logout'
import * as auth from './state/auth'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms))
const PROD = { MODE: 'production', DEV: false }
/* a browser's storage, empty: this browser has never opened the app */
const mem: Record<string, string> = {}
const store = {
  get length() { return Object.keys(mem).length }, key: (i: number) => Object.keys(mem)[i] ?? null,
  getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v },
  removeItem: (k: string) => { delete mem[k] }, clear() { for (const k of Object.keys(mem)) delete mem[k] },
} as unknown as Storage

let postman: Postman, wb: Whiteboard, host: HTMLDivElement, root: Root
let prevSeam: (() => void) | null = null
let reloads = 0
async function mount(): Promise<void> {
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<Login />) })
}
async function unmount(): Promise<void> { await act(async () => { root.unmount() }); host.remove() }
function type(sel: string, v: string): void {
  const el = host.querySelector(sel) as HTMLInputElement
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
async function press(u: string, p: string): Promise<void> {
  await act(async () => { type('#luser', u); type('#lpass', p) })
  await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
}
const formText = (): string => (host.querySelector('#loginForm') as HTMLElement).textContent || ''

beforeAll(async () => {
  sessionStorage.clear()
  prevSeam = setReloadSeam(() => { reloads++ })
  /* main.tsx's own order: the backend chosen from the address, the boot, the switch armed, the saver handed over */
  ;({ postman, wb } = await bootApp(chooseBackend(PROD, '?savefail', store)))
  armSaveFail(postman)
  watchSaves(postman)
  /* past the saver's 300 ms wait, so whatever the boot queued has been sent — or refused */
  await tick(500)
})
afterAll(async () => { watchSaves(null); if (prevSeam) setReloadSeam(prevSeam); sessionStorage.clear() })

describe('?savefail on a browser that has never opened the app', () => {
  it('the boot\'s own writes land: the app\'s first world is stored, and no save is left waiting or refused before anyone signs in', () => {
    expect(Object.keys(mem).length, 'the first world reached the browser\'s storage').toBeGreaterThan(50)
    expect({ status: postman.status, settling: saveSettling(), refused: saveRefused() }).toEqual({ status: 'saved', settling: false, refused: false })
  })
  it('the sign-in completes: Saber is in, never held at "Signing in…"', async () => {
    await mount()
    await press('ad', 'a')
    expect(host.querySelector('#lheld'), 'no held line').toBeNull()
    expect(formText()).not.toContain('Signing in…')
    expect(auth.SESSION, 'signed in').toMatchObject({ role: 'admin' })
    await unmount()
  })
  it('a change made after that is refused — the switch still shows the failed save — and nothing more reaches storage', async () => {
    const before = JSON.stringify(mem)
    wb.set('settings' as any, 'zz-savefail-probe', '"x"')
    await tick(500)
    expect({ status: postman.status, refused: saveRefused() }).toEqual({ status: 'failed', refused: true })
    expect(JSON.stringify(mem), 'nothing written').toBe(before)
  })
  /* AS IT STANDS (D2205 M2 — "a sign-in on a tab whose last person's save is still waiting is held until that save
     lands"), pinned: under the switch that save never lands, so the next sign-in on this page waits for good, saying
     why; opening the link again starts clean. Put to the owner; this pin changes only on his answer. */
  it('as it stands: he signs out with that refused change waiting — the next sign-in on this page is held, with the "not saved yet" line', async () => {
    expect(await logOut()).toBe(true)
    expect(auth.SESSION).toBeNull()
    expect(reloads, 'no reload while the save waits').toBe(0)
    await mount()
    await press('ad9', 'a9')
    expect(auth.SESSION, 'held: nobody signed in').toBeNull()
    expect(formText()).toContain('Signing in…')
    expect(formText()).toContain('The last change has not saved yet — check the connection. Sign in waits until it saves.')
    await unmount()
  })
})
