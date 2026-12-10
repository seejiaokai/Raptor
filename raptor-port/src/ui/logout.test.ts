// @vitest-environment jsdom
/* SIGN-OUT RELOADS THE PAGE (multi-squadron batch 1, step 2 — ui/logout.ts). With two units the memory holds more than
   one squadron's world, so sign-out ends the session, sends every queued save, and only then reloads; while a save is
   still waiting it does not reload (on an iPhone a reload would lose it unasked). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { logOut, setReloadSeam, reloadHeldForNote, reloadNowForSignIn } from './logout'
import { toast, clearToast, toastLeftMs } from './toast'
import { Login } from './Login'
import { watchSaves } from '../storage/savewait'
import { initStore, resetSession } from '../state/store'
import * as auth from '../state/auth'
import { UNIT, BOOT_UNIT } from '../engine/unitview'

let calls: string[] = []
let prev: (() => void) | null = null
beforeEach(() => {
  calls = []
  prev = setReloadSeam(() => { calls.push(`reload (signed in: ${auth.SESSION ? 'yes' : 'no'})`) })
  resetSession({ user: 'ad', role: 'admin' })
})
afterEach(() => { if (prev) setReloadSeam(prev); watchSaves(null); resetSession(null) })

describe('sign-out', () => {
  it('ends the session, sends the queued saves, then reloads the page — in that order', async () => {
    let status: 'saved' | 'unsaved' = 'unsaved'
    watchSaves({ get status() { return status }, flush: async () => { calls.push('flush'); status = 'saved' } } as any)
    expect(await logOut()).toBe(true)
    expect(calls).toEqual(['flush', 'reload (signed in: no)'])
    expect(UNIT, 'the unit in view is back at the boot unit').toBe(BOOT_UNIT)
  })

  it('with no postman (a test, or the dev server) it still reloads', async () => {
    watchSaves(null)
    expect(await logOut()).toBe(true)
    expect(calls).toEqual(['reload (signed in: no)'])
  })

  it('does NOT reload while a save is still waiting — the session is ended and the save band keeps its Retry', async () => {
    watchSaves({ status: 'failed', flush: async () => { calls.push('flush'); throw new Error('refused') } } as any)
    expect(await logOut()).toBe(true)
    expect(calls).toEqual(['flush'])
    expect(auth.SESSION).toBeNull()
  })

  /* the full check of multi-squadron batch 1 (18 Nov 26): the reload is owed, not dropped — the blind reads found the
     next person, of the other squadron, getting the first squadron's Tracker on the same page */
  function failingSaver() {
    let status: 'failed' | 'saved' = 'failed'
    const subs = new Set<() => void>()
    const saver = {
      get status() { return status },
      flush: async () => { calls.push('flush'); throw new Error('refused') },
      onStatus: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } },
    }
    const land = () => { status = 'saved'; [...subs].forEach(f => f()) }
    return { saver, land }
  }
  it('reloads the moment the waiting save lands, while nobody has signed in since', async () => {
    const { saver, land } = failingSaver()
    watchSaves(saver as any)
    expect(await logOut()).toBe(true)
    expect(calls).toEqual(['flush'])
    land()
    expect(calls).toEqual(['flush', 'reload (signed in: no)'])
    land()
    expect(calls.length, 'once').toBe(2)
  })
  it('…but never signs out someone who signed in before it landed', async () => {
    const { saver, land } = failingSaver()
    watchSaves(saver as any)
    expect(await logOut()).toBe(true)
    resetSession({ user: 'ad9', role: 'admin' })
    land()
    expect(calls).toEqual(['flush'])
  })

  /* HIS D3459 (9 Dec 26): sign-out with a document's save still unconfirmed waits to reload until the warning has had its
     normal time on screen, so it can be read; the warning is never carried across the reload. Sign-out itself takes any
     other note already up off the screen (clearToast, [ACCOUNTS]); what this holds is a warning raised AFTER sign-out —
     a document write refused or late — whose landing would otherwise reload the page the same instant, and (R3, below)
     a document warning already up at the press. */
  describe('D3459 — a warning is read before the reload', () => {
    const WARN = "Couldn't save that document: it may be gone after a reload. Keep your own copy."
    afterEach(() => { clearToast(); vi.useRealTimers() })

    it('D3459: the owed reload waits for the warning on screen, then reloads, once', async () => {
      vi.useFakeTimers()
      const { saver, land } = failingSaver()
      watchSaves(saver as any)
      expect(await logOut()).toBe(true)
      toast(WARN, 'blocked')
      land()
      expect(calls, 'not over the warning').toEqual(['flush'])
      vi.advanceTimersByTime(3000)
      expect(calls, 'still being read').toEqual(['flush'])
      vi.advanceTimersByTime(12000)
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      vi.advanceTimersByTime(20000)
      expect(calls.length, 'once').toBe(2)
    })

    /* THE NEXT PERSON SIGNING IN DURING THE WAIT (the security read of 11 Dec 26, finding 1 — combined R2). The wait is
       spent on a page not yet reloaded, where the sign-in form works; a sign-in there used to drop the reload for good,
       leaving the last squadron's Tracker in memory for the next person. Pressing Sign in during the wait reloads first:
       nobody is signed in on the old page, and the person signs in on the clean one. */
    it('R2: Sign in pressed during the wait reloads first, with nobody signed in — the unit seam', async () => {
      vi.useFakeTimers()
      const { saver, land } = failingSaver()
      watchSaves(saver as any)
      expect(await logOut()).toBe(true)
      expect(reloadHeldForNote(), 'no note, no wait').toBe(false)
      toast(WARN, 'blocked')
      land()
      expect(calls).toEqual(['flush'])
      expect(reloadHeldForNote()).toBe(true)
      reloadNowForSignIn()
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      expect(auth.SESSION).toBeNull()
      expect(reloadHeldForNote()).toBe(false)
      vi.advanceTimersByTime(30000)
      expect(calls.length, 'once — the wait it replaced never fires').toBe(2)
    })

    it('R2: the sign-in form, pressed during the wait, reloads the page and signs nobody in on the old one', async () => {
      ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
      initStore()
      resetSession({ user: 'ad', role: 'admin' })
      let status: 'saved' | 'unsaved' = 'unsaved'
      watchSaves({ get status() { return status }, flush: async () => { calls.push('flush'); toast(WARN, 'blocked'); status = 'saved' } } as any)
      expect(await logOut()).toBe(true)
      expect(calls, 'the reload waits for the warning').toEqual(['flush'])
      const host = document.createElement('div'); document.body.appendChild(host)
      const root = createRoot(host)
      try {
        await act(async () => { root.render(createElement(Login)) })
        const type = (sel: string, v: string) => {
          const el = host.querySelector(sel) as HTMLInputElement
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
        /* a wrong password first: its own message, no reload, the warning still being read */
        await act(async () => { type('#luser', 'ad'); type('#lpass', 'not-it') })
        await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
        expect(calls).toEqual(['flush'])
        expect(auth.SESSION).toBeNull()
        /* the right one: the page reloads first */
        await act(async () => { type('#luser', 'ad'); type('#lpass', 'a') })
        await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        expect(auth.SESSION, 'nobody is signed in on the page that still holds the last squadron').toBeNull()
      } finally {
        await act(async () => { root.unmount() })
        host.remove()
      }
    })

    it('R2: the older owed path is unchanged — a save still waiting, someone signs in, no reload', async () => {
      vi.useFakeTimers()
      const { saver, land } = failingSaver()
      watchSaves(saver as any)
      expect(await logOut()).toBe(true)
      toast(WARN, 'blocked')
      expect(reloadHeldForNote(), 'a save is waiting: a reload would lose it').toBe(false)
      resetSession({ user: 'ad9', role: 'admin' })
      land()
      vi.advanceTimersByTime(15000)
      expect(calls).toEqual(['flush'])
    })

    /* A WARNING ALREADY ON SCREEN AT THE PRESS (Astra's read of 11 Dec 26, finding 1 — combined R3). Sign-out's session
       reset takes every note off the screen; the document warning is the one it now leaves up, for the time it had
       left, and the reload waits for that too. Any other note still goes at once ([ACCOUNTS]). */
    it('R3: a document warning already showing at the press keeps its remaining time, and the reload waits for it', async () => {
      vi.useFakeTimers()
      watchSaves({ status: 'saved', flush: async () => { calls.push('flush') } } as any)
      toast(WARN, 'blocked')
      vi.advanceTimersByTime(100)
      const remaining = toastLeftMs()
      expect(remaining).toBeGreaterThan(1000)
      expect(await logOut()).toBe(true)
      expect(auth.SESSION).toBeNull()
      expect(calls, 'the warning has not been read yet').toEqual(['flush'])
      expect(document.getElementById('toastEl')?.style.opacity).toBe('1')
      expect(toastLeftMs(), 'its own time, not a fresh one').toBe(remaining)
      vi.advanceTimersByTime(remaining - 1)
      expect(calls).toEqual(['flush'])
      vi.advanceTimersByTime(2)
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      expect(document.getElementById('toastEl')?.style.opacity).toBe('0')
    })

    it('R3: any other note already showing still goes at sign-out, and the reload is at once', async () => {
      vi.useFakeTimers()
      watchSaves({ status: 'saved', flush: async () => { calls.push('flush') } } as any)
      toast('viper@mail can sign in now', null)
      expect(await logOut()).toBe(true)
      expect(document.getElementById('toastEl')?.style.opacity).toBe('0')
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      resetSession({ user: 'ad', role: 'admin' })
      toast('Not current for that shift', 'warn')
      expect(await logOut()).toBe(true)
      expect(document.getElementById('toastEl')?.style.opacity).toBe('0')
      expect(calls.length).toBe(4)
    })

    it('R3: the warning kept through sign-out is still taken down when the next person signs in', async () => {
      vi.useFakeTimers()
      const { saver } = failingSaver()
      watchSaves(saver as any)
      toast(WARN, 'blocked')
      expect(await logOut()).toBe(true)
      expect(document.getElementById('toastEl')?.style.opacity).toBe('1')
      resetSession({ user: 'ad9', role: 'admin' })
      expect(document.getElementById('toastEl')?.style.opacity).toBe('0')
      expect(toastLeftMs()).toBe(0)
    })

    it('D3459: a warning raised while the saves are sent holds the at-once reload the same way', async () => {
      vi.useFakeTimers()
      let status: 'saved' | 'unsaved' = 'unsaved'
      watchSaves({ get status() { return status }, flush: async () => { calls.push('flush'); toast(WARN, 'blocked'); status = 'saved' } } as any)
      expect(await logOut()).toBe(true)
      expect(calls).toEqual(['flush'])
      vi.advanceTimersByTime(15000)
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
    })

    it('D3459: with no note up the reload is at once, as before', async () => {
      vi.useFakeTimers()
      const { saver, land } = failingSaver()
      watchSaves(saver as any)
      expect(await logOut()).toBe(true)
      land()
      expect(calls).toEqual(['flush', 'reload (signed in: no)'])
    })
  })
})
