// @vitest-environment jsdom
/* Every Sign out hidden in the Power Apps build, and the two sign-in pages ([M365-HOSTING-TRIAL], the plan's T2; his
   D3365, D3382, D3383; the design §3, §5, §6 (d) 24, (e)). Each test runs with the build's mode stubbed to 'powerapps',
   and the same places again without it, where every button is still there and the logout behaves as today. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App, setNoSessionScreen } from '../ui/App'
import { initStore, notify, resetSession } from '../state/store'
import * as auth from '../state/auth'
import { storeBackend } from '../engine/hooks'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { setDrawer } from '../ui/pops'
import { logOut, setReloadSeam } from '../ui/logout'
import { PaGate, PA_WORDS } from './PaGate'
import { resetPaSignInForTests, setAskSeam, primePaAnswer, startPaSignIn, retryPaSignIn, PA_ANSWER_MAX_MS } from './signin'
import { setTrialDigestsSeam } from './identity'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const signInAs = async (name: string, pass: string) => act(async () => { resetSession(sessionFor(signIn(name, pass))); notify() })
const offAs = async (name: string) => act(async () => { resetSession(sessionFor({ kind: 'off', name } as any)); notify() })

const mem: Record<string, string> = {}
let host: HTMLDivElement
let root: Root
let reloads = 0
let prevReload: (() => void) | null = null
beforeAll(async () => {
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v } }
  initStore(); accountsLoad()
  /* what powerapps/paboot.ts does before the first paint in that build */
  setNoSessionScreen(PaGate)
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  prevReload = setReloadSeam(() => { reloads++ })
})
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove(); storeBackend.impl = null
  if (prevReload) setReloadSeam(prevReload)
})
beforeEach(async () => { reloads = 0; resetPaSignInForTests(); await act(async () => { resetSession(null); setDrawer(false); notify() }) })
afterEach(async () => { vi.unstubAllEnvs(); resetPaSignInForTests(); setTrialDigestsSeam(null); await act(async () => { setDrawer(false); resetSession(null); notify() }) })
const draw = async () => act(async () => { root.render(<App />) })

describe('(e) the Power Apps build: no Sign out anywhere, and the logout does nothing', () => {
  beforeEach(() => { vi.stubEnv('MODE', 'powerapps') })
  it('the top bar has no Logout', async () => {
    await draw(); await signInAs('ad', 'a')
    expect($('#vWeek, #topbar, .topbar, header'), 'the app is drawn').toBeTruthy()
    expect($('#logout')).toBeNull()
  })
  it('the phone menu has no Logout and no empty row where it stood', async () => {
    await draw(); await signInAs('ad', 'a')
    await act(async () => { setDrawer(true); notify() })
    expect($('#drawerLogout')).toBeNull()
    const rows = [...document.querySelectorAll('.drawer-row')]
    expect(rows.length, 'the menu still has its rows').toBeGreaterThan(0)
    for (const r of rows) expect(r.children.length, 'no empty row').toBeGreaterThan(0)
  })
  it('D3382: the suspended screen keeps its words and loses only its Sign out', async () => {
    await draw(); await offAs('us')
    expect(host.textContent).toMatch(/suspended/i)
    expect(host.textContent).toContain('Signed in as')
    expect($('#accOut')).toBeNull()
  })
  it('logOut() returns false, asks the Tracker nothing, keeps the session and reloads nothing', async () => {
    await draw(); await signInAs('ad', 'a')
    const before = auth.SESSION
    expect(await logOut()).toBe(false)
    expect(auth.SESSION).toBe(before)
    expect(reloads).toBe(0)
  })
  it('with nobody signed in the app draws the gate, never the sign-in card', async () => {
    await draw()
    expect($('#loginForm')).toBeNull()
    expect($('#luser')).toBeNull()
    expect($('#paCard')).toBeTruthy()
  })
})

describe('(e) 30 — every other build: all three buttons there, the logout as today', () => {
  it('the top bar, the phone menu and the suspended screen keep their sign-out; logOut ends the session and reloads', async () => {
    await draw(); await signInAs('ad', 'a')
    expect($('#logout')).toBeTruthy()
    await act(async () => { setDrawer(true); notify() })
    expect($('#drawerLogout')).toBeTruthy()
    await act(async () => { setDrawer(false); notify() })
    expect(await logOut()).toBe(true)
    expect(auth.SESSION).toBeNull()
    expect(reloads).toBe(1)
    await draw(); await offAs('us')
    expect($('#accOut')).toBeTruthy()
    await act(async () => { resetSession(null); notify() })
    expect($('#loginForm'), 'nobody signed in: the sign-in card').toBeTruthy()
    expect($('#paCard')).toBeNull()
  })
})

describe('(d) 24 — the two pages', () => {
  const host2 = () => { const h = document.createElement('div'); document.body.appendChild(h); return { h, r: createRoot(h) } }
  it("D3383: 'refused' shows the not-on-the-list page in the words as drawn, no button, no box to type in", async () => {
    vi.stubEnv('MODE', 'powerapps')
    setAskSeam(() => Promise.resolve({ user: { tenantId: '00000000-0000-4000-8000-000000000001', objectId: '00000000-0000-4000-8000-000000000009' } }))
    setTrialDigestsSeam(() => ({ admin: 'x', member: 'y' }))
    primePaAnswer(); await startPaSignIn()
    const { h, r } = host2()
    await act(async () => { r.render(<PaGate />) })
    expect(h.querySelector('.acc-h')!.textContent).toBe('This account isn’t on the list')
    expect([...h.querySelectorAll('.acc-p')].map(p => p.textContent)).toEqual([
      'TALON opens only for the Microsoft accounts on its list. There’s nothing to press or wait for here.',
      'TALON has no sign-out of its own here. To use another account, sign out of Microsoft at the top of the screen or in the Power Apps app’s menu, then sign in with that account.',
    ])
    expect(h.querySelector('button')).toBeNull()
    expect(h.querySelector('input')).toBeNull()
    expect(h.textContent).not.toMatch(/trial|can’t be added|can't be added/i)
    await act(async () => { r.unmount() }); h.remove()
  })
  it("'noanswer' shows Retry; while Retry waits it reads 'Asking Microsoft…' and cannot be pressed; no box to type in", async () => {
    vi.useFakeTimers()
    vi.stubEnv('MODE', 'powerapps')
    setAskSeam(() => new Promise(() => {}))
    primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    const { h, r } = host2()
    await act(async () => { r.render(<PaGate />) })
    expect(h.querySelector('.acc-h')!.textContent).toBe(PA_WORDS.noanswer.h)
    const b = h.querySelector('#paRetry') as HTMLButtonElement
    expect(b.textContent).toBe('Retry')
    expect(b.disabled).toBe(false)
    expect(h.querySelector('input')).toBeNull()
    await act(async () => { retryPaSignIn() })
    expect((h.querySelector('#paRetry') as HTMLButtonElement).textContent).toBe('Asking Microsoft…')
    expect((h.querySelector('#paRetry') as HTMLButtonElement).disabled).toBe(true)
    await act(async () => { await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS) })
    expect((h.querySelector('#paRetry') as HTMLButtonElement).textContent).toBe('Retry')
    await act(async () => { r.unmount() }); h.remove()
    vi.useRealTimers()
  })
  it('with no session and any other state it shows the Retry page', async () => {
    const { h, r } = host2()
    await act(async () => { r.render(<PaGate />) })
    expect(h.querySelector('#paRetry')).toBeTruthy()
    await act(async () => { r.unmount() }); h.remove()
  })
})
