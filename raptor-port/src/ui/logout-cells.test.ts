// @vitest-environment jsdom
/* SIGN-OUT'S WAIT — SIX CELLS OF THE TABLE THAT HAD NO STANDING TEST (chat 353's fifth read, 11 Dec 26 — the fresh
   Fable's C1–C6, brought in whole as they passed on fix round 5; the table:
   docs/superpowers/briefs/2026-12-11-c346-reads/round6-state-table.md). Same then other, other then same, an unknown
   name over a warning, one pick's two files beside sign-out (U4), a wrong password with a write that never answers.
   Beside ui/logout.test.ts (the findings' own tests) and ui/logout-matrix.test.tsx (every state × presser × order).
   A cell's outcome here changes only with a ruling of his, never with a fix beside it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, act } from 'react'
import { createRoot } from 'react-dom/client'
import { logOut, setReloadSeam } from './logout'
import { toast, clearToast, toastLeftMs } from './toast'
import { Login } from './Login'
import { watchSaves } from '../storage/savewait'
import { docBoot, docPick, DOC_PUT_LIMIT_MS, type DocDurable } from '../state/docs'
import { initStore, resetSession } from '../state/store'
import * as auth from '../state/auth'

let calls: string[] = []
let prev: (() => void) | null = null
const noteUp = () => { const el = document.getElementById('toastEl'); return el && el.style.opacity === '1' ? el.textContent || '' : '' }
const reader = () => document.getElementById('srSay')?.textContent || ''
const admin = () => ({ user: 'acad', role: 'admin', pid: 'stiff', name: 'ad', acct: 'admin' })
const quietSaver = () => ({ status: 'saved', flush: async () => { calls.push('flush') }, onStatus: () => () => {} })
const file = (name: string) => { const f = new File(['x'], name, { type: 'application/pdf' }); Object.defineProperty(f, 'size', { value: 1024 }); return f }
const refusingAt1s = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 1000) }) })
const WARN = "Couldn't save that document: it may be gone after a reload. Keep your own copy."
async function withLogin(fn: (signIn: (u: string, p: string) => Promise<void>) => Promise<void>) {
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
    })
  } finally { await act(async () => { root.unmount() }); host.remove() }
}
beforeEach(() => {
  calls = []
  prev = setReloadSeam(() => { calls.push(`reload (note: ${noteUp() ? 'up' : 'none'}, reader: ${reader() ? 'words' : 'empty'})`) })
  vi.useFakeTimers()
  initStore()
  resetSession(admin())
  watchSaves(quietSaver() as any)
})
afterEach(async () => { if (prev) setReloadSeam(prev); watchSaves(null); resetSession(null); clearToast(); await docBoot(null); vi.useRealTimers() })

describe('cells with no standing test', () => {
  it('C1: a write waits; the one who signed out presses, THEN another person; the write is refused — no warning drawn or said, the reload at once', async () => {
    await docBoot(refusingAt1s())
    docPick([file('a.pdf'), file('b.pdf')], (m, k) => toast(m, k))
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('ad', 'a')
      await act(async () => { vi.advanceTimersByTime(200) })
      await signIn('ad9', 'a9')
      expect(auth.SESSION).toBeNull()
      await act(async () => { await vi.advanceTimersByTimeAsync(900) })
      expect(calls).toEqual(['flush', 'reload (note: none, reader: empty)'])
      await act(async () => { vi.advanceTimersByTime(100) })
      expect(noteUp()).toBe(''); expect(reader()).toBe('')
    })
  })
  it('C2: a warning is up and waited for; the one who signed out presses (held), then another person — down and reloaded at his press', async () => {
    toast(WARN, 'blocked')
    await act(async () => { vi.advanceTimersByTime(40) })
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('ad', 'a')
      expect(calls).toEqual(['flush']); expect(noteUp()).toBe(WARN)
      await signIn('ad9', 'a9')
      expect(calls).toEqual(['flush', 'reload (note: none, reader: empty)'])
      /* and the one who signed out, pressing after him, changes nothing */
      await signIn('ad', 'a')
      expect(auth.SESSION).toBeNull(); expect(calls.length).toBe(2); expect(noteUp()).toBe('')
    })
  })
  it('C3: another person presses, then the one who signed out; the write is refused — still no warning (it stays hushed), the reload at once', async () => {
    await docBoot(refusingAt1s())
    docPick([file('a.pdf')], (m, k) => toast(m, k))
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('ad9', 'a9')
      await signIn('ad', 'a')
      await act(async () => { await vi.advanceTimersByTimeAsync(1100) })
      expect(calls).toEqual(['flush', 'reload (note: none, reader: empty)'])
    })
  })
  it('C4: an unknown sign-in name with any password, a warning up — counted as another person: down at the press, the reload at once (the reading put to the owner)', async () => {
    toast(WARN, 'blocked')
    await act(async () => { vi.advanceTimersByTime(40) })
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('nobody-of-that-name', 'x')
      expect(auth.SESSION).toBeNull()
      expect(calls).toEqual(['flush', 'reload (note: none, reader: empty)'])
    })
  })
  it("C5 (U4 beside sign-out): one file thrown at once, the other still being written, Sign out pressed — nobody presses: the warning is said when the other lands and the reload waits its time; another person's press: never said", async () => {
    let n = 0
    const firstThrows = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => { if (n++ % 2 === 0) throw new Error('at once'); return new Promise<void>(ok => { setTimeout(ok, 500) }) } })
    await docBoot(firstThrows())
    docPick([file('a.pdf'), file('b.pdf')], (m, k) => toast(m, k))
    expect(noteUp(), 'held for the other file (U4)').toBe('')
    expect(await logOut()).toBe(true)
    expect(calls).toEqual(['flush'])
    await act(async () => { await vi.advanceTimersByTimeAsync(600) })
    expect(noteUp()).toBe(WARN)
    expect(calls, 'the reload waits for it').toEqual(['flush'])
    const left = toastLeftMs()
    await act(async () => { vi.advanceTimersByTime(left + 5) })
    expect(calls.length).toBe(2)
    /* again, with another person pressing during the write's wait */
    calls = []
    resetSession(admin())
    docPick([file('a.pdf'), file('b.pdf')], (m, k) => toast(m, k))
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('ad9', 'a9')
      await act(async () => { await vi.advanceTimersByTimeAsync(600) })
      expect(calls).toEqual(['flush', 'reload (note: none, reader: empty)'])
    })
  })
  it('C6: a write that never answers, nobody signed in — a wrong password changes nothing; the write holds the reload three seconds, then its warning its own time', async () => {
    await docBoot({ load: () => Promise.resolve([]), put: () => new Promise<void>(() => {}) })
    docPick([file('a.pdf')], (m, k) => toast(m, k))
    expect(await logOut()).toBe(true)
    await withLogin(async signIn => {
      await signIn('ad9', 'wrong')
      expect(calls).toEqual(['flush'])
      await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 1) })
      expect(noteUp(), "said on the empty sign-in screen (the owner's open call)").toBe(WARN)
      await act(async () => { vi.advanceTimersByTime(13000) })
      expect(calls.length).toBe(2)
    })
  })
})
