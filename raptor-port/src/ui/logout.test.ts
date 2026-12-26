// @vitest-environment jsdom
/* SIGN-OUT RELOADS THE PAGE (multi-squadron batch 1, step 2 — ui/logout.ts). With two units the memory holds more than
   one squadron's world, so sign-out ends the session, sends every queued save, and only then reloads; while a save is
   still waiting it does not reload (on an iPhone a reload would lose it unasked). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { logOut, logOut as pressLogOut, setReloadSeam, reloadHeldForNote, reloadNowForSignIn, signInWaitsForReload } from './logout'
import { Postman } from '../storage/postman'
import { Whiteboard } from '../storage/whiteboard'
import { emptySnapshot, type Backend } from '../storage/backend'
import { toast, clearToast, toastLeftMs, toastShowing } from './toast'
import { Login } from './Login'
import { watchSaves } from '../storage/savewait'
import { docBoot, docAdd, docPick, docWritesWaiting, DOC_PUT_LIMIT_MS, type DocDurable } from '../state/docs'
import { initStore, resetSession } from '../state/store'
import * as auth from '../state/auth'
import * as view from '../state/view'
import { onBeforeTrackerLogout } from '../tracker/role.js'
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

    /* (T1 of chat 352's third read: the presser is ANOTHER person — the account ad signs out, ad9 presses; the one who
       signed out pressing here is held instead, T1(b) below) */
    it('R2: the sign-in form, pressed by the next person during the wait, reloads the page and signs nobody in on the old one', async () => {
      ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
      initStore()
      resetSession({ user: 'acad', role: 'admin', pid: 'stiff', name: 'ad', acct: 'admin' })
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
        await act(async () => { type('#luser', 'ad9'); type('#lpass', 'not-it') })
        await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
        expect(calls).toEqual(['flush'])
        expect(auth.SESSION).toBeNull()
        /* the right one: the page reloads first */
        await act(async () => { type('#luser', 'ad9'); type('#lpass', 'a9') })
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

    /* A SIGN-IN WHILE ONLY A DOCUMENT WRITE HOLDS THE RELOAD, AND A SECOND PRESS ONCE THE RELOAD IS CALLED (chat 351's
       fix read — the security read's findings 1 and 2, N3 and N4). R2 covered the wait for the note; before any note has
       come — the up-to-3-s wait for a document write (state/docs.ts DOC_PUT_LIMIT_MS) — the form still let the next
       person in on the old page, and the owed reload then gave up; and a second press after the reload was called,
       before the browser replaced the page, signed in there too. */
    describe('N3, N4 — nobody is let in on the old page', () => {
      /* the held sign-in's line under the button (ui/Login.tsx — his D2205, D2322), once a save was refused */
      const HELD_NOT_YET = 'The last change has not saved yet — check the connection. Sign in waits until it saves.'
      const heldLine = () => document.querySelector('#lheld')?.textContent
      /* A TEST THAT FAILS IN THE MIDDLE OF A SEND MUST NOT HOLD UP THE NEXT ONE ([TEST-DIET], his D3908). A page has one
         sign-out at a time (logout.ts: a press while one runs joins it). A test that failed before landing its slow
         saver's send (slowSaver, below) left that sign-out waiting for ever, and every later test's press joined it and
         sat out the runner's 20 s limit: a caught break read as a file that never finished (over 5 minutes, chat 355's
         break 25). So a send still held when a test ends is landed here, under fake timers so nothing it starts
         outlives the test, and every sign-out this block started is waited for — its own end, never a fixed time. A
         test that passes has landed its own, and this does nothing more than wait on what has already ended. Landing
         one send may start the next (U3's second group of saves, Astra's read of this change): each new one is landed
         as it comes, until every sign-out has ended. */
      const held = new Set<() => void>()
      let heldMore: (() => void) | null = null
      const hold = (land: () => void): void => { held.add(land); heldMore?.() }
      const running = new Set<Promise<boolean>>()
      const logOut = (): Promise<boolean> => {
        const out = pressLogOut()
        running.add(out)
        out.then(() => running.delete(out), () => running.delete(out))
        return out
      }
      afterEach(async () => {
        const ended = Promise.allSettled([...running]).then(() => 'ended' as const)
        let faked = false
        for (;;) {
          const more = new Promise<'more'>(ok => { heldMore = () => ok('more') })
          if (held.size && !faked) { vi.useFakeTimers(); faked = true }
          for (const land of [...held]) land()
          const next = await Promise.race([ended, more])
          heldMore = null
          if (next === 'ended') break
        }
        await docBoot(null)
      })
      const admin = () => ({ user: 'acad', role: 'admin', pid: 'stiff', name: 'ad', acct: 'admin' })
      /* a saver with nothing of its own waiting, that can be listened to (as the real postman can) */
      const quietSaver = () => ({ status: 'saved', flush: async () => { calls.push('flush') }, onStatus: () => () => {} })
      /* a drawer that never answers */
      const silent = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => new Promise<void>(() => {}) })
      const file = (name: string) => {
        const f = new File(['x'], name, { type: 'application/pdf' })
        Object.defineProperty(f, 'size', { value: 1024 })
        return f
      }
      async function withLogin(fn: (signIn: (u: string, p: string) => Promise<void>, host: HTMLElement) => Promise<void>) {
        ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
        const host = document.createElement('div'); document.body.appendChild(host)
        const root = createRoot(host)
        try {
          await act(async () => { root.render(createElement(Login)) })
          const type = (sel: string, v: string) => {
            const el = host.querySelector(sel) as HTMLInputElement
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v)
            el.dispatchEvent(new Event('input', { bubbles: true }))
          }
          await fn(async (u, p) => {
            await act(async () => { type('#luser', u); type('#lpass', p) })
            await act(async () => { (host.querySelector('#loginForm') as HTMLFormElement).requestSubmit() })
          }, host)
        } finally {
          await act(async () => { root.unmount() })
          host.remove()
        }
      }

      it("N3: Sign in pressed while only a document write holds the reload lets nobody in, and the page reloads when the write's wait ends", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf')).id).not.toBe('')
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the document write').toEqual(['flush'])
        expect(reloadHeldForNote(), 'no note yet').toBe(false)
        await withLogin(async (signIn, host) => {
          vi.advanceTimersByTime(1000)
          /* a wrong password: the card's own message, the wait kept */
          await signIn('ad9', 'not-it')
          expect(host.querySelector('#lerr')?.textContent).toBe('Incorrect username or password.')
          expect(auth.SESSION).toBeNull()
          expect(calls).toEqual(['flush'])
          /* the right one: nobody in on this page, the reload still waits for the write */
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'nobody is signed in on the page that still holds the last squadron').toBeNull()
          expect(host.querySelector('#lerr')?.textContent).toBe('')
          expect(calls, 'a reload now would lose the write').toEqual(['flush'])
          /* the write's wait ends, and no warning is raised (this drawer has none wired): the page reloads at once */
          await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
          /* N4 here too: a press before the browser has replaced the page does nothing */
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(30000) })
          expect(calls.length, 'once').toBe(2)
        })
      })

      it('N3: …and reloads the moment the write lands, where it lands sooner', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        let landWrite = () => {}
        await docBoot({ load: () => Promise.resolve([]), put: () => new Promise<void>(ok => { landWrite = ok }) })
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf')).id).not.toBe('')
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          expect(calls).toEqual(['flush'])
          await act(async () => { landWrite() })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      it("N3: with no press the write's warning is still read before the reload (D3459 unchanged)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf'), { onLost: () => toast(WARN, 'blocked') }).id).not.toBe('')
        expect(await logOut()).toBe(true)
        vi.advanceTimersByTime(DOC_PUT_LIMIT_MS)
        expect(toastLeftMs(), 'the warning is up').toBeGreaterThan(0)
        expect(calls, 'not over the warning').toEqual(['flush'])
        vi.advanceTimersByTime(13000)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      })

      /* S3 of chat 352's fix read (Opus F3; Fable's and Astra's reading A): a press during the write's wait used to make
         the reload skip the note's time — so the write's own warning, raised when its wait ended or the drawer refused
         it, was wiped by the reload in the same instant, unread; and the person pressing may be the very one who
         attached the file, signing straight back in. D3459: the reload waits "until the warning has had its normal time
         on screen". The press stays held all the while: nobody is let in on the old page.
         T1 of chat 352's third read (the security read's F1): that holds for THE PERSON WHO SIGNED OUT alone — the files
         are his. The presser here was another account (ad9), and under S3 he stood reading the last person's warning
         for its whole time; so the presser is now the one who signed out (ad — the account acad), and another person's
         press is the tests of T1 below. */
      it.each(['late', 'refused'] as const)("S3: Sign in pressed by the person who signed out, during the write's wait — the write's warning (%s) still gets its time before the reload, nobody let in", async how => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(how === 'late' ? silent()
          : { load: () => Promise.resolve([]), put: () => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 1000) }) })
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf'), { onLost: () => toast(WARN, 'blocked') }).id).not.toBe('')
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the document write').toEqual(['flush'])
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad', 'a')
          expect(auth.SESSION, 'the press is held').toBeNull()
          expect(calls).toEqual(['flush'])
          await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS) })
          const left = toastLeftMs()
          expect(left, 'the warning is up').toBeGreaterThan(1000)
          expect(calls, 'the reload must not come while the warning still has its time on screen').toEqual(['flush'])
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(left - 1) })
          expect(calls, 'still being read').toEqual(['flush'])
          await act(async () => { vi.advanceTimersByTime(2) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION, 'nobody was let in meanwhile').toBeNull()
          await act(async () => { vi.advanceTimersByTime(30000) })
          expect(calls.length, 'once').toBe(2)
        })
      })

      /* T1 of chat 352's third read: who presses decides. The person who signed out — the note is his, and it keeps its
         time once the write's wait has ended (S3). Another person — the reload comes the moment the write's wait ends,
         over the note: he is not left reading of a file not his (D3459). Before T1 both waited the note's time. */
      it.each([['the person who signed out', 'ad', 'a', true], ['another person', 'ad9', 'a9', false]] as const)("N3: pressed by %s during the note's wait with a document write waiting — nobody in, the reload once the write's wait has ended (and, for the one who signed out, the note has had its time)", async (_who, u, p, same) => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(reloadHeldForNote(), 'the reload waits for the note').toBe(true)
        vi.advanceTimersByTime(500)
        expect(docAdd(file('scan.pdf')).id).not.toBe('')
        expect(reloadHeldForNote(), 'a write is waiting: R2 does not reload over it').toBe(false)
        await withLogin(async signIn => {
          await signIn(u, p)
          expect(auth.SESSION).toBeNull()
          expect(calls).toEqual(['flush'])
          /* U1 of chat 352's fourth read: another person's press takes the note down there and then — this test used
             to accept it still up, in front of him, for the whole of the write's wait */
          expect(noteUp(), same ? 'his own note stays' : "the last person's note is off the screen at the press").toBe(same ? WARN : '')
          await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS) })
          const left = toastLeftMs()
          if (same) expect(left, 'the note still has time on screen').toBeGreaterThan(0)
          else expect(left, 'no note is up').toBe(0)
          if (same) {
            /* S3 of chat 352's fix read: his own press does not cut his note's time while a write holds the reload */
            expect(calls, 'not over the note').toEqual(['flush'])
            expect(auth.SESSION).toBeNull()
            await act(async () => { vi.advanceTimersByTime(left + 1) })
          }
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(30000) })
          expect(calls.length, 'once').toBe(2)
        })
      })

      it("N3: the note's wait ending on a document write waiting (back to waiting on saves), then a press — nobody in, the reload on landing", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        /* a write starts waiting just before the note's time is up: the timer moves back to waiting on the saves */
        vi.advanceTimersByTime(toastLeftMs() - 100)
        expect(docAdd(file('scan.pdf')).id).not.toBe('')
        vi.advanceTimersByTime(200)
        expect(reloadHeldForNote(), "the note's wait is over").toBe(false)
        expect(calls, 'the write still holds the reload').toEqual(['flush'])
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          expect(calls).toEqual(['flush'])
          await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      /* his D2205 (M2), drawn and ruled since (D2322 — pictures 10, f6a, f6b) and built by the multi-squadron batch
         (ui/Login.tsx, step G): a TEXT save failed or unsent holds sign-out with no end, and a sign-in pressed then is
         HELD — "Signing in…", nobody let in — until it lands; then the owed reload runs with nobody signed in. A
         document write waiting beside it changes nothing of that. (Until the bring-in of main, 11 Dec 26, this test held
         the hosting trial's older path, where D2205 was still waiting to be drawn: the sign-in went on, on this page.) */
      it('N3: a text save failed beside the document write — the sign-in is held (D2205, D2322), and the reload comes once it lands', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        const { saver, land } = failingSaver()
        watchSaves(saver as any)
        expect(docAdd(file('scan.pdf')).id).not.toBe('')
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'D2205: held, nobody let in on this page').toBeNull()
          expect(heldLine()).toBe(HELD_NOT_YET)
          expect(calls, 'no reload over the waiting save').toEqual(['flush'])
          await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS); land(); vi.advanceTimersByTime(20000) })
          expect(calls, 'it landed: the owed reload, nobody signed in').toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      it('N4: a second press of Sign in after the reload is called does nothing — no session, no second reload', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        let status: 'saved' | 'unsaved' = 'unsaved'
        watchSaves({ get status() { return status }, flush: async () => { calls.push('flush'); toast(WARN, 'blocked'); status = 'saved' }, onStatus: () => () => {} } as any)
        expect(await logOut()).toBe(true)
        expect(reloadHeldForNote()).toBe(true)
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
          /* the browser has not replaced the page yet: Enter again, or a password manager's submit and then Enter */
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'nobody is signed in on the page that still holds the last squadron').toBeNull()
          expect(calls.length, 'the reload is not called twice').toBe(2)
        })
      })

      /* S4 of chat 352's fix read (all three readers; Opus F4 names the Tracker's "Reload site?" answered Cancel): the
         reload was asked and the browser did not replace the page — the load stopped, or the question was answered
         Cancel. Every later Sign in used to do nothing, for good. A press on a page still standing more than about 2 s
         after the reload was asked asks it again; nobody is ever let in on the old page, and N4 keeps: a press within
         that time does nothing. */
      it('S4: a reload the browser never carried out is asked again by a later press — never a session, never twice within 2 s', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        expect(await logOut()).toBe(true)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(calls.length, 'N4: a press at once does nothing').toBe(2)
          vi.advanceTimersByTime(1900)
          await signIn('ad9', 'a9')
          expect(calls.length, 'N4: still inside the 2 s').toBe(2)
          vi.advanceTimersByTime(200)
          await signIn('ad9', 'a9')
          expect(calls, 'the page is still standing: the reload is asked again').toEqual(['flush', 'reload (signed in: no)', 'reload (signed in: no)'])
          expect(auth.SESSION, 'nobody is let in on the old page').toBeNull()
          await signIn('ad9', 'a9')
          expect(calls.length, 'and not twice within 2 s of that ask').toBe(3)
          vi.advanceTimersByTime(10 * 60 * 1000)
          await signIn('ad9', 'a9')
          await signIn('ad9', 'a9')
          expect(calls.length, 'ten minutes on: asked once more, the card never dead').toBe(4)
          expect(auth.SESSION).toBeNull()
        })
      })

      /* S1 of chat 352's fix read, by the route the readers walked (Astra's proof): a refusal held for the pick's other
         file, a text save failed, sign-out, and the next person presses Sign in on this page — held there since the
         bring-in of main, 11 Dec 26 (his D2205, D2322, built by the multi-squadron batch; before it the hosting trial
         still let him in). The other file then settles: nothing of the last person's file is said to the one standing
         at the card, and the write's place in the waiting count is still let go. */
      it.each(['kept', 'refused', 'late'] as const)("S1: the last person's held document refusal is not said to the next person, held at the sign-in under D2205 (the other file %s)", async how => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot({
          load: () => Promise.resolve([]),
          put: r => r.name === 'private-scan.pdf'
            ? new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 50) })
            : new Promise<void>((ok, no) => { if (how === 'kept') setTimeout(ok, 1500); if (how === 'refused') setTimeout(() => no(new Error('quota')), 1500) }),
        })
        const said: string[] = []
        /* (said as the app says it — through the note, ui/InputWindow.tsx DocField — so what is DRAWN can be read below) */
        expect(docPick([file('private-scan.pdf'), file('photo.pdf')], (m, k) => { said.push(m); toast(m, k) })).toHaveLength(2)
        await vi.advanceTimersByTimeAsync(100)
        expect(said, 'held while the other file is unsettled').toEqual([])
        expect(docWritesWaiting()).toBe(1)
        const { saver } = failingSaver()
        watchSaves(saver as any)
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'D2205: held, nobody let in on this page').toBeNull()
          expect(heldLine()).toBe(HELD_NOT_YET)
          await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
          expect(docWritesWaiting(), 'the write is let go all the same').toBe(0)
          /* nobody new is signed in now, so the pick's warning is still raised for the person who signed out — but from
             the other person's press none is drawn or read out on this page (ui/logout.ts otherPressed — U1; his D3469) */
          expect(drawn(), 'the next person reads of a file that is not theirs').toBe('')
          expect(reader(), 'nor is it read out').toBe('')
          expect(calls, 'the text save still waits: no reload over it').toEqual(['flush'])
          expect(auth.SESSION).toBeNull()
        })
      })

      /* ---- CHAT 352's THIRD READ (11 Dec 26): T1 (the security read's F1), T2 (its F2), T3 (Fable's F1), T5 (the
         security read's L1 and L2) ---- */
      /* T1 — THE WARNING KEEPS ITS TIME ONLY FOR THE PERSON WHO SIGNED OUT. S3 made every held press wait the warning's
         whole time, so another person, standing at the card he had just pressed, read the last person's file names for
         seconds. His D3459: "the next person at that computer would read of a file not theirs". Another person's right
         password brings the reload at once — when the write ends, with no wait for a warning (a), or over a warning
         already up (b) — and once another person has pressed it stays so. The one who signed out keeps the wait, held. */
      const refusingAt1s = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 1000) }) })
      const noteUp = () => { const el = document.getElementById('toastEl'); return el && el.style.opacity === '1' ? el.textContent || '' : '' }
      it.each(['late', 'refused'] as const)("T1(a): ANOTHER person pressed Sign in during the write's wait — the reload comes the moment the write ends (%s), the warning never waited for", async how => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(how === 'late' ? silent() : refusingAt1s())
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf'), { onLost: () => toast(WARN, 'blocked') }).id).not.toBe('')
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the document write').toEqual(['flush'])
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'the press is held').toBeNull()
          expect(calls, 'a reload now would lose the write').toEqual(['flush'])
          await act(async () => { await vi.advanceTimersByTimeAsync((how === 'late' ? DOC_PUT_LIMIT_MS : 1000) - 500) })
          expect(calls, "the write has ended: the reload at once, not after the last person's warning has had its time").toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(30000) })
          expect(calls.length, 'once').toBe(2)
        })
      })

      /* the security read's own proof, by its route: two files picked, both refused a second later, sign-out inside
         that second, and another account's right password */
      it("T1(a): the next person who pressed Sign in is never left reading the last person's document names (the security read's proof)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(refusingAt1s())
        watchSaves(quietSaver() as any)
        expect(docPick([file('viper-sick-note.pdf'), file('viper-att-c.pdf')], (m, k) => toast(m, k))).toHaveLength(2)
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the two document writes').toEqual(['flush'])
        await withLogin(async signIn => {
          await act(async () => { vi.advanceTimersByTime(300) })
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'held: nobody let in').toBeNull()
          expect(noteUp(), 'no warning yet').toBe('')
          await act(async () => { await vi.advanceTimersByTimeAsync(800) })
          expect(calls, 'the writes were refused: the reload in the same instant').toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      it('T1(a): once another person has pressed it stays so — a later press by the one who signed out does not bring the wait back', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf'), { onLost: () => toast(WARN, 'blocked') }).id).not.toBe('')
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad9', 'a9')
          vi.advanceTimersByTime(500)
          await signIn('ad', 'a')
          expect(auth.SESSION, 'both held').toBeNull()
          expect(calls).toEqual(['flush'])
          await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS - 1000) })
          expect(calls, 'the other person may still be standing there: no wait for the warning').toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      it('T1(b): a warning already up — ANOTHER person pressing reloads at once, nobody in', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(reloadHeldForNote(), 'the reload waits for the warning').toBe(true)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad9', 'a9')
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      it("T1(b): a warning already up — the person who signed out pressing stays held, and the reload comes when the warning's time ends, nobody let in", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(reloadHeldForNote(), 'the reload waits for the warning').toBe(true)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad', 'a')
          expect(auth.SESSION, 'held: nobody is let in on the old page').toBeNull()
          expect(calls, 'his own warning keeps its time').toEqual(['flush'])
          const left = toastLeftMs()
          expect(left).toBeGreaterThan(1000)
          expect(noteUp(), 'still up').toBe(WARN)
          /* pressed again: still held, still nothing */
          await signIn('ad', 'a')
          expect(calls).toEqual(['flush'])
          await act(async () => { vi.advanceTimersByTime(left - 1) })
          expect(calls, 'still being read').toEqual(['flush'])
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(2) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION, 'nobody was let in meanwhile').toBeNull()
          await act(async () => { vi.advanceTimersByTime(30000) })
          expect(calls.length, 'once').toBe(2)
        })
      })

      /* Fable's P3 of the third read, by who presses: a first press during the write's wait, a second once its warning
         is up. The one who signed out is held both times and the warning has its time; another person's second press
         (after the first person's first) reloads at once. */
      it("T1: the person who signed out pressing before the warning and again while it is up — held both times, the reload when the warning's time ends", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        expect(docAdd(file('scan.pdf'), { onLost: () => toast(WARN, 'blocked') }).id).not.toBe('')
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await signIn('ad', 'a')
          await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS) })
          const left = toastLeftMs()
          expect(left, 'the warning is up').toBeGreaterThan(3000)
          await signIn('ad', 'a')
          expect(calls, 'the second press does not wipe it').toEqual(['flush'])
          expect(auth.SESSION).toBeNull()
          await act(async () => { vi.advanceTimersByTime(1000) })
          expect(toastLeftMs(), 'its time is not yet up').toBeGreaterThan(1000)
          expect(noteUp()).toBe(WARN)
          /* another person now: the reload at once, the warning's time not waited out — and the warning taken down
             (U1 of chat 352's fourth read: it used to stay up on the page asked to reload) */
          await signIn('ad9', 'a9')
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(noteUp(), 'not left up for him').toBe('')
          expect(toastLeftMs()).toBe(0)
          expect(auth.SESSION).toBeNull()
        })
      })

      /* T2 (the security read's F2): S4's re-ask reloaded without asking whether a save is waiting — every other road
         to the reload asks. With one waiting the reload is owed, as sign-out owes it, and comes when the save lands. */
      it('T2: a press 2 s after a reload that never happened does not reload over a waiting save — the reload is owed, and comes when the save lands', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        let status: 'saved' | 'failed' = 'saved'
        const subs = new Set<() => void>()
        watchSaves({ get status() { return status }, flush: async () => { calls.push('flush') }, onStatus: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } } } as any)
        expect(await logOut()).toBe(true)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        /* the browser did not carry the reload out; meanwhile a save comes to wait (built by hand, as the read did) */
        status = 'failed'
        await withLogin(async signIn => {
          vi.advanceTimersByTime(2100)
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'never a session').toBeNull()
          expect(calls, 'never a reload over a waiting save').toEqual(['flush', 'reload (signed in: no)'])
          /* the save lands — his Retry, or the saver getting through: the owed reload is asked */
          status = 'saved'; [...subs].forEach(f => f())
          expect(calls).toEqual(['flush', 'reload (signed in: no)', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
          ;[...subs].forEach(f => f())
          expect(calls.length, 'once').toBe(3)
        })
      })

      /* T3 (Fable's F1): sign-out is still SENDING the queued saves (a network wait once saves go to a server). A right
         password then was let in on the old page, and sign-out's reload, finding someone in, gave up for good. */
      function slowSaver(end: 'saved' | 'failed') {
        let status: 'unsaved' | 'saving' | 'saved' | 'failed' = 'unsaved'
        let land: () => void = () => {}
        const subs = new Set<() => void>()
        const saver = {
          get status() { return status },
          flush: () => { calls.push('flush'); status = 'saving'; return new Promise<void>((ok, no) => { land = () => { held.delete(land); status = end; if (end === 'saved') ok(); else no(new Error('refused')); [...subs].forEach(f => f()) }; hold(land) }) },
          onStatus: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } },
        }
        return { saver, land: () => land(), mend: () => { status = 'saved'; [...subs].forEach(f => f()) } }
      }
      it.each([['another person', 'ad9', 'a9'], ['the person who signed out', 'ad', 'a']] as const)('T3: Sign in pressed by %s while sign-out is still sending the queued saves is held — the page reloads when the send ends, nobody let in', async (_who, u, p) => {
        initStore()
        resetSession(admin())
        const { saver, land } = slowSaver('saved')
        watchSaves(saver as any)
        const out = logOut()
        await Promise.resolve(); await Promise.resolve()
        expect(auth.SESSION, 'signed out, the sign-in screen is up').toBeNull()
        expect(calls).toEqual(['flush'])
        await withLogin(async signIn => {
          await signIn(u, p)
          expect(auth.SESSION, 'held: nobody is let in while the saves are still being sent').toBeNull()
          expect(calls, 'not over a save on its way').toEqual(['flush'])
          await act(async () => { land(); expect(await out).toBe(true) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      /* …and where the send ends with a text save FAILED, that press was held all the same (nobody in while it was
         sending), the reload is owed — and the press STAYS held, "not saved yet", until the save lands (his D2205, D2322,
         built by the multi-squadron batch — joined at the bring-in of main, 11 Dec 26; the hosting trial's older path
         let the next press in on this page); then the owed reload, nobody signed in */
      it("T3: the send ending with a failed text save — the press during it was held, and stays held (D2205, D2322) until the save lands; then the reload, nobody signed in", async () => {
        initStore()
        resetSession(admin())
        const { saver, land, mend } = slowSaver('failed')
        watchSaves(saver as any)
        const out = logOut()
        await Promise.resolve(); await Promise.resolve()
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'held while it was sending').toBeNull()
          await act(async () => { land(); expect(await out).toBe(true) })
          expect(calls, 'a text save is waiting: no reload').toEqual(['flush'])
          expect(auth.SESSION).toBeNull()
          expect(heldLine()).toBe(HELD_NOT_YET)
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'D2205: still held, nobody let in on this page').toBeNull()
          await act(async () => { mend() })
          expect(calls, 'it landed: the owed reload, nobody signed in').toEqual(['flush', 'reload (signed in: no)'])
          expect(auth.SESSION).toBeNull()
        })
      })

      /* T5 (the security read's L1, L2): the wait before a press may ask the reload again doubles on each ask — 2, 4,
         8 s, to about 30 s at most — so a person pressing every few seconds cannot keep restarting a slow reload; and
         it is counted on the page's own clock, which a change of the computer's time does not move. */
      it('T5: each re-ask of the reload doubles the wait before the next (2, 4, 8 … 30 s at most)', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        expect(await logOut()).toBe(true)
        expect(calls.length).toBe(2)
        await withLogin(async signIn => {
          const pressAfter = async (ms: number) => { vi.advanceTimersByTime(ms); await signIn('ad9', 'a9'); return calls.length - 2 }
          expect(await pressAfter(2100), 'after 2 s: asked again').toBe(1)
          expect(await pressAfter(2100), 'now 4 s must pass: 2 s on, nothing').toBe(1)
          expect(await pressAfter(2000), '4.1 s on: asked').toBe(2)
          expect(await pressAfter(4100), 'now 8 s: 4.1 s on, nothing').toBe(2)
          expect(await pressAfter(4000), '8.1 s on: asked').toBe(3)
          expect(await pressAfter(8100), 'now 16 s: nothing').toBe(3)
          expect(await pressAfter(8000), '16.1 s on: asked').toBe(4)
          expect(await pressAfter(16100), 'now 30 s, not 32: 16.1 s on, nothing').toBe(4)
          expect(await pressAfter(14000), '30.1 s on: asked').toBe(5)
          expect(await pressAfter(29000), 'and 30 s from then on: nothing at 29 s').toBe(5)
          expect(await pressAfter(1100), 'asked at 30.1 s').toBe(6)
          expect(auth.SESSION, 'never a session').toBeNull()
        })
      })

      it("T5: the wait is counted on the page's own clock — the computer's time moved back does not put the re-ask off, nor moved forward bring it early", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        expect(await logOut()).toBe(true)
        expect(calls.length).toBe(2)
        await withLogin(async signIn => {
          vi.setSystemTime(Date.now() + 60 * 60 * 1000)
          await signIn('ad9', 'a9')
          expect(calls.length, 'the time moved an hour on, no time passed: N4, nothing').toBe(2)
          vi.advanceTimersByTime(2100)
          vi.setSystemTime(Date.now() - 2 * 60 * 60 * 1000)
          await signIn('ad9', 'a9')
          expect(calls.length, 'the time moved two hours back, 2.1 s passed: asked again').toBe(3)
          expect(auth.SESSION).toBeNull()
        })
      })

      it('T5: a new sign-out starts the wait afresh, at 2 s', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(2100); await signIn('ad9', 'a9')
          vi.advanceTimersByTime(4100); await signIn('ad9', 'a9')
          expect(calls.length, 'asked twice more: the wait stands at 8 s').toBe(4)
        })
        /* a session set by the test's own hand (the form lets nobody in here), and a second sign-out on this page */
        resetSession(admin())
        expect(await logOut()).toBe(true)
        expect(calls.length).toBe(6)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(1900); await signIn('ad9', 'a9')
          expect(calls.length, 'inside 2 s: nothing').toBe(6)
          vi.advanceTimersByTime(200); await signIn('ad9', 'a9')
          expect(calls.length, '2.1 s on: asked — 2 s again, not 8').toBe(7)
        })
      })

      /* ---- CHAT 352's FOURTH READ (11 Dec 26): U1 (Fable's F1, the security read's F1, Opus's F1 — all three) and U2
         (the security read's F2, Opus's F2) ---- */
      /* U1 — ONCE ANOTHER PERSON HAS PRESSED SIGN IN, NOTHING OF THE LAST PERSON'S WARNING STAYS DRAWN OR IS READ OUT.
         T1 made the reload stop waiting for the warning; it never took the warning down. So the names stayed in front
         of the one who had pressed: for the whole of another write's wait (a), painted — and handed to a screen reader
         30 ms on — where the write's end raised the warning and asked the reload in the same instant (b), and on the
         page asked to reload, which stays painted until the browser has the fresh one, or for good where the load is
         stopped or "Reload site?" answered Cancel (c). */
      const NAMES = "Couldn't save that document: viper-sick-note.pdf and viper-att-c.pdf may be gone after a reload. Keep your own copies."
      const drawn = () => document.getElementById('toastEl')?.textContent || ''
      const reader = () => document.getElementById('srSay')?.textContent || ''
      /* what stands on the page at the moment the reload is asked — the old page stays painted until it is replaced */
      const watchReload = () => {
        const at: { note: string, drawn: string, reader: string }[] = []
        setReloadSeam(() => { at.push({ note: noteUp(), drawn: drawn(), reader: reader() }); calls.push('reload') })
        return at
      }
      it("U1(a): a warning is up and another file's write still waits; another person presses Sign in — the warning goes at the press, not when the write's wait ends (Fable's proof)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(silent())
        watchSaves(quietSaver() as any)
        toast(NAMES, 'blocked')
        await act(async () => { vi.advanceTimersByTime(40) })
        expect(docPick([file('other.pdf')], (m, k) => toast(m, k))).toHaveLength(1)
        expect(await logOut()).toBe(true)
        expect(noteUp(), 'kept through sign-out for the one who signed out (R3)').toContain('viper-sick-note.pdf')
        expect(reader()).toContain('viper-sick-note.pdf')
        expect(calls, 'held for the second write').toEqual(['flush'])
        await withLogin(async signIn => {
          await act(async () => { vi.advanceTimersByTime(300) })
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          expect(calls, 'the write still waits: no reload yet').toEqual(['flush'])
          expect(noteUp(), "at his press: the last person's file names are off the screen").toBe('')
          expect(drawn(), 'not left in the box, fading').toBe('')
          expect(reader(), "nor in the screen reader's copy").toBe('')
          await act(async () => { vi.advanceTimersByTime(1500) })
          expect(noteUp()).toBe('')
          expect(reader()).toBe('')
        })
      })

      it("U1(b): two files refused after another person pressed — the warning naming them is never drawn, nor put in the screen reader's copy (the security read's and Opus's proofs, turned round)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot(refusingAt1s())
        watchSaves(quietSaver() as any)
        const at = watchReload()
        expect(docPick([file('viper-sick-note.pdf'), file('viper-att-c.pdf')], (m, k) => toast(m, k))).toHaveLength(2)
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await act(async () => { vi.advanceTimersByTime(300) })
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          await act(async () => { await vi.advanceTimersByTimeAsync(800) })
          expect(calls).toEqual(['flush', 'reload'])
          expect(at, 'on the page the next person is looking at while the browser loads the fresh one').toEqual([{ note: '', drawn: '', reader: '' }])
          /* the old page's timers still run until it is replaced: nothing is handed to a screen reader a beat later */
          await act(async () => { vi.advanceTimersByTime(40) })
          expect(reader()).toBe('')
          expect(drawn()).toBe('')
        })
      })

      it("U1(b): two picks' writes ending one after the other, another person having pressed — the first's warning is not drawn while the second still holds the reload", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        await docBoot({ load: () => Promise.resolve([]), put: r => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), r.name === 'viper-sick-note.pdf' ? 1000 : 2000) }) })
        watchSaves(quietSaver() as any)
        const at = watchReload()
        expect(docPick([file('viper-sick-note.pdf')], (m, k) => toast(m, k))).toHaveLength(1)
        expect(docPick([file('viper-att-c.pdf')], (m, k) => toast(m, k))).toHaveLength(1)
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => {
          await act(async () => { vi.advanceTimersByTime(300) })
          await signIn('ad9', 'a9')
          await act(async () => { await vi.advanceTimersByTimeAsync(800) })
          expect(calls, 'the second write still waits').toEqual(['flush'])
          expect(drawn(), "the first file's warning, raised with the other person standing there").toBe('')
          await act(async () => { vi.advanceTimersByTime(40) })
          expect(reader()).toBe('')
          await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
          expect(calls).toEqual(['flush', 'reload'])
          expect(at).toEqual([{ note: '', drawn: '', reader: '' }])
        })
      })

      it("U1(c): a warning already up, another person presses — it is down when the reload is asked, at once and with no fade, and stays down on a page the browser never replaces (Opus's and Fable's proofs)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        const at = watchReload()
        toast(NAMES, 'blocked')
        await act(async () => { vi.advanceTimersByTime(40) })
        expect(await logOut()).toBe(true)
        expect(noteUp(), 'kept for the one who signed out').toBe(NAMES)
        expect(reader()).toBe(NAMES)
        await withLogin(async signIn => {
          vi.advanceTimersByTime(500)
          await signIn('ad9', 'a9')
          expect(calls).toEqual(['flush', 'reload'])
          expect(at).toEqual([{ note: '', drawn: '', reader: '' }])
          /* the load stopped, or "Reload site?" answered Cancel (S4): the names do not come back for the rest of their time */
          await act(async () => { vi.advanceTimersByTime(1500) })
          expect(toastShowing()).toBeNull()
          expect(toastLeftMs()).toBe(0)
          expect(drawn()).toBe('')
          expect(reader()).toBe('')
        })
      })

      /* (the tail, since the bring-in of main, 11 Dec 26: the send ending with the text save failed, his press stays held
         — his D2205, D2322 — so nobody is "next let in" on this page; the warning stays down for him all the while) */
      it("U1: while sign-out is still sending the queued saves with a warning up, another person's press takes it down — and it stays down while he is held at the sign-in (D2205, D2322)", async () => {
        initStore()
        resetSession(admin())
        const { saver, land } = slowSaver('failed')
        watchSaves(saver as any)
        toast(NAMES, 'blocked')
        const out = logOut()
        await Promise.resolve(); await Promise.resolve()
        expect(noteUp(), 'kept through sign-out').toBe(NAMES)
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'held while it was sending').toBeNull()
          expect(drawn(), 'down at his press').toBe('')
          toast(NAMES, 'blocked')
          expect(drawn(), 'and no warning is drawn for him while nobody is signed in').toBe('')
          await act(async () => { land(); expect(await out).toBe(true) })
          await signIn('ad9', 'a9')
          expect(auth.SESSION, 'D2205: held, nobody let in on this page').toBeNull()
          expect(heldLine()).toBe(HELD_NOT_YET)
          toast(NAMES, 'blocked')
          expect(drawn(), 'still no warning drawn for him').toBe('')
        })
      })

      it('U1: a fresh sign-out starts afresh — the next person who signs out has his own warning drawn and waited for', async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        toast(NAMES, 'blocked')
        expect(await logOut()).toBe(true)
        await withLogin(async signIn => { await signIn('ad9', 'a9') })
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        /* the browser never replaced the page; a session set by the test's own hand, and a second sign-out on it */
        resetSession(admin())
        toast(WARN, 'blocked')
        expect(noteUp()).toBe(WARN)
        expect(await logOut()).toBe(true)
        expect(noteUp(), 'his own warning keeps its time').toBe(WARN)
        expect(calls.length, 'and the reload waits for it').toBe(3)
        vi.advanceTimersByTime(13000)
        expect(calls.length).toBe(4)
      })

      /* U2 — THE NOTE'S OWN TIME IS COUNTED ON THE PAGE'S CLOCK TOO (T5 moved only the re-ask's). It read the computer's
         time: set back an hour while a warning was up, sign-out armed the reload's wait for the hour — the warning long
         gone at its own time, and every press by the person who signed out swallowed; set forward, sign-out found no
         warning up, took it down and reloaded at once, unread. */
      it("U2: the computer's time set back an hour while a warning is up — the reload still comes when the warning's own time ends, the one who signed out not held past it (Opus's and the security read's proofs)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        vi.advanceTimersByTime(500)
        const left = toastLeftMs()
        vi.setSystemTime(Date.now() - 60 * 60 * 1000)
        expect(toastLeftMs(), "its time on screen is not the clock's").toBe(left)
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the warning').toEqual(['flush'])
        await withLogin(async signIn => {
          await act(async () => { vi.advanceTimersByTime(left - 1) })
          expect(noteUp(), 'still being read').toBe(WARN)
          expect(calls).toEqual(['flush'])
          await act(async () => { vi.advanceTimersByTime(2) })
          expect(noteUp(), 'the warning has gone at its own time').toBe('')
          expect(calls, 'and the reload with it — not an hour on').toEqual(['flush', 'reload (signed in: no)'])
          await signIn('ad', 'a')
          expect(auth.SESSION).toBeNull()
        })
      })

      it("U2: the computer's time set forward an hour while a warning is up — sign-out still keeps it for the time it had left", async () => {
        vi.useFakeTimers()
        watchSaves(quietSaver() as any)
        toast(WARN, 'blocked')
        vi.advanceTimersByTime(500)
        const left = toastLeftMs()
        expect(left).toBeGreaterThan(1000)
        vi.setSystemTime(Date.now() + 60 * 60 * 1000)
        expect(toastLeftMs()).toBe(left)
        expect(toastShowing()?.msg).toBe(WARN)
        expect(await logOut()).toBe(true)
        expect(noteUp(), 'not taken down at the press').toBe(WARN)
        expect(calls, 'the reload waits for it').toEqual(['flush'])
        vi.advanceTimersByTime(left - 1)
        expect(calls).toEqual(['flush'])
        vi.advanceTimersByTime(2)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      })

      it("U2: whatever the page's clock says, a note's time left is never more than the longest a note holds (12 s)", () => {
        vi.useFakeTimers()
        toast(WARN, 'blocked')
        const now = performance.now()
        const spy = vi.spyOn(performance, 'now').mockReturnValue(now - 60 * 60 * 1000)
        try { expect(toastLeftMs()).toBe(12000) } finally { spy.mockRestore() }
        expect(toastLeftMs()).toBeLessThanOrEqual(12000)
      })

      /* U3 of chat 352's fourth read (Astra's finding 1 — T3's twin): TWO SIGN-OUTS OVERLAPPING. One group of saves is
         being sent and another is queued; each sign-out asked the saver to send. When the first group landed, one ask
         went on to send the second group — the other found the queue empty, came back, and asked the reload with the
         second group still on its way. Overlapping sign-outs are now ONE: the second is handed the first's answer, and
         the reload is never asked while a save is still being sent. By the real saver, on a store that answers late. */
      it("U3: two sign-outs overlapping, a second group of saves still queued — no reload until that group has been sent (Astra's proof)", async () => {
        const pending: { land: () => void }[] = []
        const kept: string[] = []
        const backend: Backend = {
          loadAll: async () => emptySnapshot(), put: async () => {}, remove: async () => {},
          unfinished: () => null, writeJournal: async () => {},
          /* each group's send is held for the block's cleanup too, so a check failing before it lands holds up no later test */
          putMany: entries => new Promise<void>(ok => { const land = () => { held.delete(land); kept.push(...entries.map(e => e.id)); ok() }; pending.push({ land }); hold(land) }),
        }
        const wb = new Whiteboard()
        const postman = new Postman(backend)
        postman.attach(wb)
        watchSaves(postman)
        const reloads: string[] = []
        setReloadSeam(() => { reloads.push(postman.status) })
        resetSession(admin())
        wb.set('settings', 'first', '1')
        const sending = postman.flush()
        wb.set('settings', 'second', '2')
        const first = logOut(), second = logOut()
        for (let i = 0; i < 10; i++) await Promise.resolve()
        expect(auth.SESSION).toBeNull()
        expect(signInWaitsForReload('acad9'), 'held while the saves are still being sent').toBe(true)
        pending[0].land()
        for (let i = 0; i < 15; i++) await Promise.resolve()
        const seen = { status: postman.status, kept: [...kept], reloads: [...reloads], held: signInWaitsForReload('acad9') }
        /* both sends ended before anything is asserted, so a failure here leaves no sign-out held for the next test */
        pending[1].land()
        expect(await Promise.all([sending.then(() => true), first, second])).toEqual([true, true, true])
        postman.detach()
        expect(seen.status).toBe('saving')
        expect(seen.kept).toEqual(['first'])
        expect(seen.reloads, 'the second group has not landed: a reload here abandons it').toEqual([])
        expect(seen.held, 'and Sign in is still held').toBe(true)
        expect(reloads, 'one reload, once everything is sent').toEqual(['saved'])
      })

      it('U3: a second press of Sign out while the first is still sending is the same sign-out — one send, one reload, who signed out kept', async () => {
        initStore()
        resetSession(admin())
        const { saver, land } = slowSaver('saved')
        watchSaves(saver as any)
        const first = logOut()
        await Promise.resolve(); await Promise.resolve()
        const second = logOut()
        await Promise.resolve(); await Promise.resolve()
        expect(calls, 'the saves are asked to go once').toEqual(['flush'])
        await withLogin(async signIn => {
          await signIn('ad', 'a')
          expect(auth.SESSION, 'held').toBeNull()
          await act(async () => { land(); expect(await first).toBe(true); expect(await second).toBe(true) })
          expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        })
      })

      /* V1 of chat 353's fifth read (all four readers — U3's twins): U3 kept the reload off a save BEING SENT at
         sign-out's own end and at the gate, and three other roads still asked only "is one waiting?", which a save on
         its way is not (storage/savewait.ts): the warning's wait ending by time, the reload asked again on a page
         still standing, and the reload for a sign-in during the warning's wait. Every road now asks the one question
         — waiting OR being sent — and, held by it, owes the reload until the save lands. A store that answers late
         (the database step's); a saver moved by hand, as the real postman's states move. */
      function handSaver() {
        let status: 'saved' | 'saving' | 'unsaved' | 'failed' = 'saved'
        const subs = new Set<() => void>()
        return {
          saver: { get status() { return status }, flush: async () => { calls.push('flush') }, onStatus: (f: () => void) => { subs.add(f); return () => { subs.delete(f) } } },
          set(s: 'saved' | 'saving' | 'unsaved' | 'failed') { status = s; [...subs].forEach(f => f()) },
          get status() { return status },
        }
      }
      it("V1: the warning's wait ends while a save is being sent — no reload over it; owed, and asked when the save lands (Fable's P1, the security read's proof)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(calls, 'held for the warning').toEqual(['flush'])
        const left = toastLeftMs()
        vi.advanceTimersByTime(left - 100)
        hs.set('unsaved'); hs.set('saving')
        vi.advanceTimersByTime(200)
        expect(calls, "the warning's time is over, the save still on its way: no reload over it").toEqual(['flush'])
        vi.advanceTimersByTime(20000)
        expect(calls, 'owed for as long as it is being sent').toEqual(['flush'])
        hs.set('saved')
        expect(calls, 'and asked the moment it has landed').toEqual(['flush', 'reload (saver: saved)'])
        hs.set('saved'); vi.advanceTimersByTime(20000)
        expect(calls.length, 'once').toBe(2)
      })
      it("V1: the same by the real saver on a store that answers late — the warning's wait ending owes the reload until the group has landed (Astra's F1a)", async () => {
        vi.useFakeTimers()
        const pending: (() => void)[] = []
        const backend: Backend = {
          loadAll: async () => emptySnapshot(), put: async () => {}, remove: async () => {},
          unfinished: () => null, writeJournal: async () => {},
          putMany: () => new Promise<void>(ok => pending.push(ok)),
        }
        const wb = new Whiteboard()
        const postman = new Postman(backend)
        postman.attach(wb)
        watchSaves(postman)
        const reloads: string[] = []
        setReloadSeam(() => { reloads.push(postman.status) })
        resetSession(admin())
        toast(WARN, 'blocked')
        await logOut()
        expect(reloads).toEqual([])
        wb.set('settings', 'late-group', 'new data')
        await vi.advanceTimersByTimeAsync(301)
        const sending = postman.status
        await vi.advanceTimersByTimeAsync(toastLeftMs() + 1)
        const atExpiry = [...reloads]
        pending[0]()
        await Promise.resolve(); await Promise.resolve()
        postman.detach()
        expect(sending).toBe('saving')
        expect(atExpiry, 'no reload asked before the group has landed').toEqual([])
        expect(reloads).toEqual(['saved'])
      })
      it("V1: the reload asked again on a page still standing — never over a save being sent; owed, and asked when it lands (Fable's P2, Astra's F1b)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        expect(await logOut()).toBe(true)
        expect(calls).toEqual(['flush', 'reload (saver: saved)'])
        /* the browser did not carry the reload out; a save then goes out */
        hs.set('unsaved'); hs.set('saving')
        vi.advanceTimersByTime(2100)
        expect(signInWaitsForReload('acad9'), 'nobody is let in').toBe(true)
        expect(auth.SESSION).toBeNull()
        expect(calls, 'the second ask does not go out over the save').toEqual(['flush', 'reload (saver: saved)'])
        expect(signInWaitsForReload('acad'), 'nor for a second press, by anyone').toBe(true)
        expect(calls.length).toBe(2)
        hs.set('saved')
        expect(calls, 'owed: asked again once it has landed').toEqual(['flush', 'reload (saver: saved)', 'reload (saver: saved)'])
        hs.set('saved')
        expect(calls.length, 'once').toBe(3)
      })
      it("V1: the reload for a sign-in during the warning's wait is not there to take while a save is being sent — and asked for directly, it is owed, not made", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(reloadHeldForNote(), 'the reload waits for the warning').toBe(true)
        hs.set('unsaved'); hs.set('saving')
        expect(reloadHeldForNote(), 'a save is being sent: a reload now would abandon it').toBe(false)
        reloadNowForSignIn()
        expect(calls, 'a caller that asks all the same gets no reload over the save').toEqual(['flush'])
        hs.set('saved')
        vi.advanceTimersByTime(20000)
        expect(calls, 'it comes once the save has landed').toEqual(['flush', 'reload (saver: saved)'])
      })

      /* V2 of chat 353's fifth read (Fable's F3 — the gap U1 and U3 left between them): a warning kept through
         sign-out, its wait running; a save sent by another road after sign-out's own send was over; ANOTHER person
         presses. The gate hushed the warning and held him, and arranged no reload: he stood at a blank card for the
         rest of a warning nobody could see — up to 12 s after the save had landed. His press now ends the warning's
         wait and owes the reload, which comes the moment the save lands. */
      it("V2: another person presses while a save is being sent after sign-out's own send, the warning's wait running — the reload comes when the save lands, not after the warning's time (Fable's P3)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        expect(toastLeftMs()).toBeGreaterThan(3000)
        vi.advanceTimersByTime(500)
        hs.set('unsaved'); hs.set('saving')
        expect(signInWaitsForReload('acad9'), 'held').toBe(true)
        expect(document.getElementById('toastEl'), 'the warning is off the page at his press').toBeNull()
        expect(calls, 'no reload over the save').toEqual(['flush'])
        vi.advanceTimersByTime(200)
        hs.set('saved')
        expect(calls, 'the reload the moment the save has landed — no blank wait').toEqual(['flush', 'reload (saver: saved)'])
        vi.advanceTimersByTime(20000)
        expect(calls.length, "once — the warning's old wait never fires").toBe(2)
        expect(auth.SESSION).toBeNull()
      })
      it("V2: …and while the save is still on its way nothing reloads, however long — neither his press nor the warning's old wait (the security read's proof)", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        hs.set('saving')
        expect(signInWaitsForReload('acad9'), 'held: a save is being sent').toBe(true)
        vi.advanceTimersByTime(13000)
        expect(calls).toEqual(['flush'])
        hs.set('saved')
        expect(calls).toEqual(['flush', 'reload (saver: saved)'])
      })
      it("V2: the person who signed out pressing then is held and keeps his warning its time — the reload after it, or when the save lands if that is later", async () => {
        vi.useFakeTimers()
        initStore()
        resetSession(admin())
        const hs = handSaver()
        watchSaves(hs.saver as any)
        setReloadSeam(() => { calls.push(`reload (saver: ${hs.status})`) })
        toast(WARN, 'blocked')
        expect(await logOut()).toBe(true)
        const left = toastLeftMs()
        vi.advanceTimersByTime(500)
        hs.set('unsaved'); hs.set('saving')
        expect(signInWaitsForReload('acad'), 'held').toBe(true)
        expect(toastShowing()?.msg, 'his warning stays').toBe(WARN)
        hs.set('saved')
        expect(calls, 'the save landed inside the warning’s time: the warning still has it').toEqual(['flush'])
        vi.advanceTimersByTime(left)
        expect(calls).toEqual(['flush', 'reload (saver: saved)'])
      })

      /* V3 of chat 353's fifth read (Fable's F4): with overlapping sign-outs one (U3), a second Logout pressed while
         the Tracker's Save / Discard / Stay question was open — by the keyboard, from another page; the question's
         shade stops the mouse — was handed the first's answer and never reached the Tracker, whose own rule had
         brought the tab, and the question, back in sight (tracker/app/core.js: "A question already up is answered
         first"). It does so again, and is still the same sign-out. */
      it('V3: a second Logout while the Tracker asks Save / Discard / Stay brings the Tracker and its question back in sight — the same sign-out: one answer, one send, one reload', async () => {
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        let open = false, asked = 0, answer: (v: boolean) => void = () => {}
        /* the Tracker's handler, in the shape core.js gives it */
        onBeforeTrackerLogout(async (show: () => void) => {
          if (open) { show(); return false }
          open = true; asked++; show()
          return await new Promise<boolean>(ok => { answer = v => { open = false; ok(v) } })
        })
        try {
          const first = logOut()
          await Promise.resolve(); await Promise.resolve()
          expect(view.CURPAGE, 'the first press shows the question over the Tracker').toBe('tracker')
          /* he tabs to another page with the question still open, and presses Logout there */
          view.setPage('viewsched')
          const second = logOut()
          await Promise.resolve(); await Promise.resolve()
          expect(view.CURPAGE, 'the question is back in sight').toBe('tracker')
          expect(second, 'the same sign-out').toBe(first)
          expect(asked, 'the Tracker is asked once').toBe(1)
          expect(auth.SESSION, 'nothing ended while the question is open').not.toBeNull()
          answer(true)
          expect(await first).toBe(true); expect(await second).toBe(true)
          expect(calls, 'one send, one reload').toEqual(['flush', 'reload (signed in: no)'])
          /* a question left open by a failure above is answered, so no sign-out is left held for the next test */
        } finally { answer(false); await Promise.resolve(); await Promise.resolve(); onBeforeTrackerLogout(null as any) }
      })
      it('V3: with no question from the Tracker a second Logout in the same breath moves no page', async () => {
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        view.setPage('viewsched')
        const first = logOut(), second = logOut()
        expect(view.CURPAGE).toBe('viewsched')
        expect(await first).toBe(true); expect(await second).toBe(true)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
      })
      it('V3: Stay answered after the second press keeps the session — and a Logout after that asks afresh', async () => {
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        let answer: (v: boolean) => void = () => {}, asked = 0
        onBeforeTrackerLogout(async (show: () => void) => { asked++; show(); return await new Promise<boolean>(ok => { answer = ok }) })
        try {
          const first = logOut()
          await Promise.resolve()
          const second = logOut()
          answer(false)
          expect(await first).toBe(false); expect(await second).toBe(false)
          expect(auth.SESSION).not.toBeNull()
          expect(calls).toEqual([])
          view.setPage('viewsched')
          const third = logOut()
          await Promise.resolve()
          expect(asked, 'a new question').toBe(2)
          answer(false); await third
          /* a question left open by a failure above is answered Stay, so no sign-out is left held for the next test (Astra's
             read of [TEST-DIET] batch 2): taking the handler away does not answer it */
        } finally { answer(false); onBeforeTrackerLogout(null as any) }
      })

      it('N4: the same after a reload nobody pressed for (no note, at once)', async () => {
        initStore()
        resetSession(admin())
        watchSaves(quietSaver() as any)
        expect(await logOut()).toBe(true)
        expect(calls).toEqual(['flush', 'reload (signed in: no)'])
        await withLogin(async signIn => {
          await signIn('ad9', 'a9')
          expect(auth.SESSION).toBeNull()
          expect(calls.length).toBe(2)
        })
      })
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
