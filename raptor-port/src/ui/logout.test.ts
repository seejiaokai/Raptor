// @vitest-environment jsdom
/* SIGN-OUT RELOADS THE PAGE (multi-squadron batch 1, step 2 — ui/logout.ts). With two units the memory holds more than
   one squadron's world, so sign-out ends the session, sends every queued save, and only then reloads; while a save is
   still waiting it does not reload (on an iPhone a reload would lose it unasked). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { logOut, setReloadSeam } from './logout'
import { toast, clearToast } from './toast'
import { watchSaves } from '../storage/savewait'
import { resetSession } from '../state/store'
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
     note already up off the screen (clearToast, [ACCOUNTS]); what this holds is a warning raised AFTER sign-out — a
     document write refused or late — whose landing would otherwise reload the page the same instant. */
  describe('D3459 — a warning raised after sign-out is read before the reload', () => {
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

    it('D3459: someone signing in while the warning is read is never signed out by it', async () => {
      vi.useFakeTimers()
      const { saver, land } = failingSaver()
      watchSaves(saver as any)
      expect(await logOut()).toBe(true)
      toast(WARN, 'blocked')
      land()
      resetSession({ user: 'ad9', role: 'admin' })
      vi.advanceTimersByTime(15000)
      expect(calls).toEqual(['flush'])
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
