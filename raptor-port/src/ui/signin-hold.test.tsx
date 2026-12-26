// @vitest-environment jsdom
/* A SIGN-IN WAITS FOR THE LAST SAVE (batch 1's second half, plan §8 — step G; his D2205 (M2), D2322; pictures 10, f6a,
   f6b on docs/mock/2026-11-22-msq-b1-screens/). On a shared computer the last person signed out with a change still
   saving; the next person presses Sign in:
   - held: the button "Signing in…", greyed, one line under it — "Waiting for the last change on this page to save."
     (picture 10); a save that failed — "The last change has not saved yet — check the connection. Sign in waits until it
     saves." (f6b) — so the page never reloads over the last person's change;
   - once it lands, the sign-out's owed reload runs first (the next person gets a fresh Tracker — ui/logout.ts), and the
     page after it shows his typed name kept, the password empty, "Saved. Press Sign in again." (f6a) — never the
     password kept;
   - if nobody signed out here, the press signs him in at once, even while a save waits.
   Red first on the code before the change. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { Login } from './Login'
import { initStore, resetSession } from '../state/store'
import * as auth from '../state/auth'
import { watchSaves } from '../storage/savewait'
import { logOut, setReloadSeam, freshPageSeam } from './logout'
import { KEPT_NAME_KEY, peekKeptName, dropKeptName } from './signinhold'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WAITING = 'Waiting for the last change on this page to save.'
const NOT_YET = 'The last change has not saved yet — check the connection. Sign in waits until it saves.'
const SAVED = 'Saved. Press Sign in again.'

/* a saver whose last change is on its way ('saving') or refused ('failed'), landing on demand */
function saver(start: 'saving' | 'failed' | 'unsaved') {
  let status: string = start
  const subs = new Set<() => void>()
  const s = {
    get status() { return status },
    flush: async () => { if (status === 'failed') throw new Error('refused') },
    onStatus: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } },
  }
  const set = async (to: string) => { await act(async () => { status = to; [...subs].forEach(f => f()) }) }
  return { s, land: () => set('saved'), fail: () => set('failed') }
}

let host: HTMLDivElement, root: Root
let reloads: string[] = []
let prevSeam: (() => void) | null = null
async function mount() {
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<Login />) })
}
beforeEach(async () => {
  initStore()
  resetSession(null)
  sessionStorage.clear()
  /* each test is a page of its own: the hosting trial's gate (ui/logout.ts signInWaitsForReload) lets nobody in on a page
     whose reload was asked, and the seam's reload replaces no page (the bring-in of main, 11 Dec 26) */
  freshPageSeam()
  reloads = []
  prevSeam = setReloadSeam(() => { reloads.push(auth.SESSION ? `reload, signed in as ${auth.SESSION.user}` : 'reload, nobody signed in') })
})
afterEach(async () => {
  await act(async () => { root.unmount() })
  host.remove(); sessionStorage.clear(); resetSession(null); watchSaves(null)
  if (prevSeam) setReloadSeam(prevSeam)
})
function type(sel: string, v: string) {
  const el = host.querySelector(sel) as HTMLInputElement
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
async function press(u: string, p: string) {
  await act(async () => { type('#luser', u); type('#lpass', p) })
  await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
}
const button = () => host.querySelector('#loginForm button.go') as HTMLButtonElement
const text = () => (host.querySelector('#loginForm') as HTMLElement).textContent || ''
/* Saber signs out with his change still saving */
async function saberLeaves(sv: ReturnType<typeof saver>) {
  resetSession({ user: 'ad', role: 'admin' })
  watchSaves(sv.s as any)
  expect(await logOut()).toBe(true)
  expect(reloads, 'no reload while it waits').toEqual([])
  expect(auth.SESSION).toBeNull()
}

describe('picture 10 — the sign-in held while the last change saves', () => {
  /* (a change in flight at sign-out is finished by the sign-out's own send — ui/logout.ts flushSaves; what is left waiting
     after it is a change queued and not yet sent, or one refused) */
  it('held: nobody signed in, "Signing in…" greyed, the waiting line; a refused save turns it to the not-saved line', async () => {
    const sv = saver('unsaved')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'a9')
    expect(auth.SESSION, 'the save still goes under Saber’s name').toBeNull()
    expect(button().textContent).toBe('Signing in…')
    expect(button().disabled).toBe(true)
    expect(text()).toContain(WAITING)
    await sv.fail()
    expect(auth.SESSION).toBeNull()
    expect(text()).toContain(NOT_YET)
    expect(text()).not.toContain(WAITING)
  })
  it('it lands: the owed reload runs with nobody signed in, the typed name kept for the page after it — never the password', async () => {
    const sv = saver('failed')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'a9')
    await sv.land()
    expect(reloads).toEqual(['reload, nobody signed in'])
    expect(auth.SESSION, 'never signed in on the page about to reload').toBeNull()
    const raw = sessionStorage.getItem(KEPT_NAME_KEY) || ''
    expect(JSON.parse(raw).name).toBe('ad9')
    expect(Object.keys(JSON.parse(raw)).sort(), 'the name and its time only').toEqual(['at', 'name'])
    /* this page's own card, while the reload comes (or if it is held back): the same as the page after it */
    expect(button().disabled).toBe(false)
    expect(text()).toContain(SAVED)
    expect((host.querySelector('#lpass') as HTMLInputElement).value).toBe('')
    /* never for the card of the page that wrote it (its reload never happened) */
    expect(peekKeptName()).toBeNull()
    dropKeptName()
  })
  /* the bring-in of main's reads (12 Dec 26 — the fresh Opus read's F1, the security read's F2): the "Saved…" card asks for
     one more press, and main's gate now holds that press while the owed reload is on its way (ui/logout.ts
     signInWaitsForReload) — the press used to throw the kept name away first, so the page after the reload came up empty,
     not "his name kept" (D2322) */
  it('a press on the "Saved…" card while the owed reload is on its way: nobody let in, his name still kept for the page after it', async () => {
    const sv = saver('failed')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'a9')
    await sv.land()
    expect(reloads).toEqual(['reload, nobody signed in'])
    expect(text()).toContain(SAVED)
    /* the press comes inside the two seconds the gate allows a reload on its way — pinned, never left to the machine's
       speed (D87; the narrow read's note 2) */
    const t0 = performance.now()
    const soon = vi.spyOn(performance, 'now').mockReturnValue(t0 + 100)
    try {
      await press('ad9', 'a9')
    } finally { soon.mockRestore() }
    expect(auth.SESSION, 'never signed in on the page about to reload').toBeNull()
    expect(reloads, 'no second reload').toHaveLength(1)
    const raw = sessionStorage.getItem(KEPT_NAME_KEY)
    expect(raw && JSON.parse(raw).name, 'his name kept for the page after the reload').toBe('ad9')
    expect(text(), 'the same card, still asking for the press').toContain(SAVED)
    dropKeptName()
  })
  /* the narrow read of that fix (chat 361, 12 Dec 26): a wrong password typed on the "Saved…" card dropped the kept name
     before the password was checked, so the reload on its way, or the right password's press after it, came up empty */
  it('a wrong password on the "Saved…" card, then the right one some seconds later: his name still kept for the page after the reload', async () => {
    const sv = saver('failed')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'a9')
    await sv.land()
    expect(reloads).toEqual(['reload, nobody signed in'])
    await press('ad9', 'wrong')
    expect(text()).toContain('Incorrect username or password.')
    const mid = sessionStorage.getItem(KEPT_NAME_KEY)
    expect(mid && JSON.parse(mid).name, 'a wrong password drops nothing: the reload on its way still keeps his name').toBe('ad9')
    const t0 = performance.now()
    const later = vi.spyOn(performance, 'now').mockReturnValue(t0 + 60_000)
    try {
      await press('ad9', 'a9')
    } finally { later.mockRestore() }
    expect(auth.SESSION, 'never signed in on the page about to reload').toBeNull()
    expect(reloads, 'the reload asked again').toHaveLength(2)
    const raw = sessionStorage.getItem(KEPT_NAME_KEY)
    expect(raw && JSON.parse(raw).name, 'his name kept for the page after it').toBe('ad9')
    dropKeptName()
  })
  /* Astra's F1 of the same reads: the reload stopped (a "Leave site?" answered Stay, or the load cancelled), and the press
     comes more than two seconds after it was asked — the gate asks the reload again, inside the press */
  it('the reload stopped, a press some seconds later: the reload asked again, his name kept for the page after it', async () => {
    const sv = saver('failed')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'a9')
    await sv.land()
    expect(reloads).toEqual(['reload, nobody signed in'])
    const t0 = performance.now()
    const later = vi.spyOn(performance, 'now').mockReturnValue(t0 + 60_000)
    try {
      await press('ad9', 'a9')
    } finally { later.mockRestore() }
    expect(auth.SESSION, 'never signed in on the page about to reload').toBeNull()
    expect(reloads, 'the reload asked again').toHaveLength(2)
    const raw = sessionStorage.getItem(KEPT_NAME_KEY)
    expect(raw && JSON.parse(raw).name, 'his name kept for the page after it').toBe('ad9')
    dropKeptName()
  })
  it('the page after the reload: his name kept, the password empty, "Saved. Press Sign in again."; one press signs him in', async () => {
    sessionStorage.setItem(KEPT_NAME_KEY, JSON.stringify({ name: 'ad9', at: Date.now() }))
    await mount()
    expect((host.querySelector('#luser') as HTMLInputElement).value).toBe('ad9')
    expect((host.querySelector('#lpass') as HTMLInputElement).value).toBe('')
    expect(text()).toContain(SAVED)
    await press('ad9', 'a9')
    expect(auth.SESSION?.user).toBeTruthy()
    expect(sessionStorage.getItem(KEPT_NAME_KEY), 'thrown away at the press').toBeNull()
    expect(text()).not.toContain(SAVED)
  })
  it('a kept name older than ten minutes is not used', async () => {
    sessionStorage.setItem(KEPT_NAME_KEY, JSON.stringify({ name: 'ad9', at: Date.now() - 11 * 60_000 }))
    await mount()
    expect((host.querySelector('#luser') as HTMLInputElement).value).toBe('')
    expect(text()).not.toContain(SAVED)
  })
  it('nobody signed out here: signed in at once, the save still waiting', async () => {
    const sv = saver('unsaved')
    watchSaves(sv.s as any)
    await mount()
    await press('ad9', 'a9')
    expect(auth.SESSION?.name).toBe('ad9')
    expect(sv.s.status).toBe('unsaved')
    expect(text()).not.toContain(WAITING)
    await sv.land()
    expect(reloads).toEqual([])
    expect(auth.SESSION?.user).toBeTruthy()
  })
  it('nothing waiting: signed in at once, as always', async () => {
    watchSaves({ status: 'saved' } as any)
    await mount()
    await press('ad9', 'a9')
    expect(auth.SESSION?.user).toBeTruthy()
    expect(text()).not.toContain(WAITING)
  })
  it('a wrong password is said at once, never held', async () => {
    const sv = saver('unsaved')
    await saberLeaves(sv)
    await mount()
    await press('ad9', 'wrong')
    expect(text()).toContain('Incorrect username or password.')
    expect(button().textContent).toBe('Sign in')
    expect(button().disabled).toBe(false)
  })
})
