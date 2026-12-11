// @vitest-environment jsdom
// @vitest-environment-options { "url": "http://localhost:5173/" }
/* T2's code reads, 7 Dec 26 (chat 309) — each finding a reader proved, held here by a test that failed before its fix
   ([M365-HOSTING-TRIAL], the plan's T2; the design §1, §2, §7; his D3365). The readers: a fresh Opus, a fresh Fable, the
   security reader (D1411) and Astra (stopped by its service; its claims read from its log). Made-up all-zero ids only. */
import { createHash, webcrypto } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import * as accounts from '../state/accounts'
import * as store from '../state/store'
import * as auth from '../state/auth'
import { identityKey, setTrialDigestsSeam } from './identity'
import { PA_ANSWER_MAX_MS, paState, primePaAnswer, resetPaSignInForTests, retryPaSignIn, setAskSeam, setPaReloadSeam, startPaSignIn } from './signin'
import { watchSaves } from '../storage/savewait'
import { PaGate, PA_WORDS } from './PaGate'
import { RETRY_MIN_MS } from '../ui/pagedownload'
import { privateFileRefusal, trialDigestsFrom } from './vite-plugin'
import { installProbeBridge } from '../probe-bridge'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const T = '00000000-0000-4000-8000-000000000001'
const ADMIN = '00000000-0000-4000-8000-000000000003'
const MEMBER = '00000000-0000-4000-8000-000000000004'
const hex = (t: string, o: string) => createHash('sha256').update(identityKey(t, o)!).digest('hex')
const DIGESTS = { admin: hex(T, ADMIN), member: hex(T, MEMBER) }
const acct = (id: string) => accounts.ACCOUNTS_LIST.find(a => a.id === id)!
let saved: any[]
let asks = 0

beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto)
  resetPaSignInForTests()
  setTrialDigestsSeam(() => DIGESTS)
  store.resetSession(null)
  saved = accounts.ACCOUNTS_LIST.map(a => ({ ...a }))
  asks = 0
})
afterEach(() => {
  accounts.ACCOUNTS_LIST.splice(0, accounts.ACCOUNTS_LIST.length, ...saved)
  resetPaSignInForTests(); setTrialDigestsSeam(null); setPaReloadSeam(null); store.resetSession(null)
  vi.unstubAllGlobals(); vi.unstubAllEnvs()
})
async function signInAs(objectId: string) {
  setAskSeam(() => { asks++; return Promise.resolve({ user: { tenantId: T, objectId } }) })
  primePaAnswer()
  await startPaSignIn()
}

describe('the gate’s fallback page has a working way forward (Opus F1, Fable F1; the design §1)', () => {
  it('signed in, the session then lost by a route nobody foresaw: Retry reloads the app, which asks Microsoft afresh', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    await signInAs(ADMIN)
    expect(paState()).toBe('in')
    store.resetSession(null)
    const h = document.createElement('div'); document.body.appendChild(h)
    const r = createRoot(h)
    await act(async () => { r.render(<PaGate />) })
    const b = h.querySelector('#paRetry') as HTMLButtonElement
    expect(b.disabled).toBe(false)
    await act(async () => { b.click() })
    expect(reloads).toBe(1)
    await act(async () => { r.unmount() }); h.remove()
  })
  it('but never while a save waits: the press reloads nothing until the save has landed (the fix read, F1)', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    await signInAs(ADMIN)
    store.resetSession(null)
    watchSaves({ status: 'failed' } as any)
    try {
      retryPaSignIn()
      expect(reloads).toBe(0)
      watchSaves({ status: 'saved' } as any)
      retryPaSignIn()
      expect(reloads).toBe(1)
      /* (the first press started the button's busy round — the next test's; its real timer is cleared here) */
    } finally { watchSaves(null); resetPaSignInForTests() }
  })
  /* the round-3 Opus read, 10 Dec 26, finding 2: that press showed nothing at all and the button stayed live. As for the
     failed-page Retry (D1636), a press that cannot reload still reads as tried — and by his D3456 (9 Dec 26) it reads so
     without a word changing: the button goes grey for one round of the claw, about 1.3 s, still reading "Retry", then
     comes back; "Asking Microsoft…" is only for when Microsoft is asked */
  it('a press while a save waits makes no fresh page: the button stays "Retry", grey and unpressable for one claw round, then pressable again (D3456)', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    setAskSeam(() => { asks++; return new Promise(() => {}) })
    watchSaves({ status: 'failed' } as any)
    vi.useFakeTimers()
    const h = document.createElement('div'); document.body.appendChild(h)
    const r = createRoot(h)
    try {
      await act(async () => { r.render(<PaGate />) })
      const b = () => h.querySelector('#paRetry') as HTMLButtonElement
      const look = () => [b().disabled, b().textContent, b().style.background !== '']
      expect(look()).toEqual([false, PA_WORDS.noanswer.btn, false])
      await act(async () => { b().click() })
      expect(look(), 'grey at once, its word unchanged').toEqual([true, PA_WORDS.noanswer.btn, true])
      /* the fresh Opus read of 495d8c09d (9 Dec 26): the grey itself, solid — the app's own greys, the hover's brightening
         off — and no "busy" told to a screen reader, since nothing is being asked */
      const st = b().style
      expect([st.background, st.color, st.filter, b().getAttribute('aria-busy')], 'the held grey, as drawn')
        .toEqual(['var(--edge-2)', 'var(--ink-2)', 'none', null])
      await act(async () => { vi.advanceTimersByTime(RETRY_MIN_MS - 50) })
      expect(look(), 'still grey just short of one round').toEqual([true, PA_WORDS.noanswer.btn, true])
      await act(async () => { vi.advanceTimersByTime(50) })
      expect(look(), 'back after one round, the save still waiting').toEqual([false, PA_WORDS.noanswer.btn, false])
      expect([reloads, asks, paState()]).toEqual([0, 0, 'idle'])
    } finally {
      await act(async () => { r.unmount() }); h.remove()
      vi.useRealTimers(); watchSaves(null)
    }
  })
  it('"Asking Microsoft…" shows only while Microsoft is asked, never on a press that waits for a save (D3456)', async () => {
    setPaReloadSeam(() => {})
    setAskSeam(() => { asks++; return new Promise(() => {}) })
    vi.useFakeTimers()
    const h = document.createElement('div'); document.body.appendChild(h)
    const r = createRoot(h)
    try {
      /* no answer in ten seconds: the Retry page, whose Retry asks Microsoft again */
      primePaAnswer(); void startPaSignIn()
      await act(async () => { vi.advanceTimersByTime(PA_ANSWER_MAX_MS) })
      expect(paState()).toBe('noanswer')
      await act(async () => { r.render(<PaGate />) })
      const b = () => h.querySelector('#paRetry') as HTMLButtonElement
      const look = () => [b().disabled, b().textContent, b().style.background !== '']
      expect(look()).toEqual([false, PA_WORDS.noanswer.btn, false])
      await act(async () => { b().click() })
      expect(asks, 'Microsoft is asked again').toBe(2)
      expect(look(), 'asking: the words change, the colour stays').toEqual([true, PA_WORDS.noanswer.busy, false])
      expect(b().getAttribute('aria-busy'), 'busy is told only while Microsoft is asked').toBe('true')
      await act(async () => { vi.advanceTimersByTime(PA_ANSWER_MAX_MS) })
      expect(look(), 'no answer again').toEqual([false, PA_WORDS.noanswer.btn, false])
      /* the page now stands for a session lost some other way, a save waiting: that press asks nobody */
      resetPaSignInForTests(); setPaReloadSeam(() => {})
      watchSaves({ status: 'failed' } as any)
      await act(async () => { store.notify() })
      await act(async () => { b().click() })
      expect([asks, ...look()], 'held, never "Asking Microsoft…"').toEqual([2, true, PA_WORDS.noanswer.btn, true])
    } finally {
      await act(async () => { r.unmount() }); h.remove()
      vi.useRealTimers(); watchSaves(null)
    }
  })
  /* Astra's read of T2, 9 Dec 26, finding 3 — the fallback page from every state it can stand for, and the three things
     its Retry must never replace */
  it('nothing asked yet and nobody signed in: the page’s Retry still has a way forward (a fresh page)', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    setAskSeam(() => { asks++; return new Promise(() => {}) })
    expect(paState()).toBe('idle')
    const h = document.createElement('div'); document.body.appendChild(h)
    const r = createRoot(h)
    await act(async () => { r.render(<PaGate />) })
    const b = h.querySelector('#paRetry') as HTMLButtonElement
    expect(b.disabled).toBe(false)
    await act(async () => { b.click() })
    /* a fresh page, never a new ask: Microsoft's library keeps its first answer for the life of the page (Astra's
       round-2 read, 10 Dec 26, finding 2 — the sum of the two let an ask pass for the reload) */
    expect(reloads, 'a fresh page').toBe(1)
    expect(asks, 'no new ask on this page').toBe(0)
    await act(async () => { r.unmount() }); h.remove()
  })
  it('a session in use is never replaced: Retry neither reloads the page nor asks Microsoft again', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    await signInAs(ADMIN)
    const before = auth.SESSION
    expect(before).toMatchObject({ user: 'acad' })
    asks = 0
    retryPaSignIn()
    expect(reloads, 'no fresh page under a person who is signed in').toBe(0)
    expect(asks).toBe(0)
    expect(paState()).toBe('in')
    expect(auth.SESSION).toBe(before)
  })
  it('"not on the list" is never replaced: Retry does nothing there', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    await signInAs('00000000-0000-4000-8000-000000000009')
    expect(paState()).toBe('refused')
    asks = 0
    retryPaSignIn()
    expect([reloads, asks, paState(), auth.SESSION]).toEqual([0, 0, 'refused', null])
  })
  it('an attempt already waiting is never replaced: Retry starts no second one, and its own answer still gets in', async () => {
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    let answerNow: (a: unknown) => void = () => {}
    setAskSeam(() => { asks++; return new Promise(res => { answerNow = res }) })
    primePaAnswer()
    const done = startPaSignIn()
    expect(paState()).toBe('waiting')
    retryPaSignIn()
    expect([reloads, asks, paState()]).toEqual([0, 1, 'waiting'])
    answerNow({ user: { tenantId: T, objectId: ADMIN } })
    await done
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
  })
})

describe('contract (b) holds after sign-in too: an account relinked to another person is never his session (Fable F2)', () => {
  it('in the Power Apps build the member account relinked while he is in the app → off, as at sign-in', async () => {
    vi.stubEnv('MODE', 'powerapps')
    await signInAs(MEMBER)
    expect(auth.SESSION).toMatchObject({ user: 'acus', pid: 'bane' })
    acct('acus').pid = 'stiff'
    expect(accounts.sessionNow()).toMatchObject({ role: 'off', pid: null })
  })
  it('in every other build the relink still makes the session again for the account’s person, as today', async () => {
    await signInAs(MEMBER)
    acct('acus').pid = 'stiff'
    expect(accounts.sessionNow()).toMatchObject({ pid: 'stiff' })
  })
})

describe('the private file (Fable F3, the security reader’s LOW-2)', () => {
  it('the same object id on both lines is refused: the member’s Microsoft account would open as Saber', () => {
    expect(() => trialDigestsFrom({ PA_TENANT_ID: T, PA_ADMIN_OBJECT_ID: ADMIN, PA_MEMBER_OBJECT_ID: ADMIN.toUpperCase() })).toThrow(/same/)
    /* two empty ones (no file) are not the same account */
    expect(trialDigestsFrom({})).toEqual({ admin: '', member: '' })
  })
  it('a VITE_ name in the private file is refused — Vite would publish its value — naming it, never its value', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pa-env-'))
    try {
      writeFileSync(join(dir, '.env.powerapps.local'), `PA_TENANT_ID=${T}\nVITE_PA_NOTE=99999999-2222-4333-8444-555555555555\n`)
      const why = privateFileRefusal(dir)
      expect(why).toMatch(/VITE_PA_NOTE/)
      expect(why).not.toMatch(/99999999/)
      /* names Vite still publishes though they hold a dot or a dash (the fix read, F2) */
      for (const name of ['VITE_PA.NOTE', 'VITE_PA-NOTE']) {
        writeFileSync(join(dir, '.env.powerapps.local'), `PA_TENANT_ID=${T}\n${name}=99999999-2222-4333-8444-555555555555\n`)
        expect(privateFileRefusal(dir)).toContain(name)
      }
      writeFileSync(join(dir, '.env.powerapps.local'), `PA_TENANT_ID=${T}\n# VITE_ in a comment is fine\n`)
      expect(privateFileRefusal(dir)).toBeNull()
      rmSync(join(dir, '.env.powerapps.local'))
      expect(privateFileRefusal(dir), 'no private file at all').toBeNull()
    } finally { rmSync(dir, { recursive: true, force: true }) }
  })
})

describe('the probe bridge never in the Power Apps build, by its own guard as well as its caller’s (security LOW-1, Fable F4)', () => {
  it('installs nothing in that build, even on localhost', () => {
    vi.stubEnv('MODE', 'powerapps')
    installProbeBridge()
    expect((window as any).raptorMe).toBeUndefined()
    expect((window as any).raptorRole).toBeUndefined()
  })
})
