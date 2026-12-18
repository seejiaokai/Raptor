// @vitest-environment jsdom
/* The sign-in by Microsoft in the Power Apps build ([M365-HOSTING-TRIAL], the plan's T2; his D3365, D3381 — D3383;
   the design §6 (a)–(d), (f)). The player's answer, the two built-in digests and the clock are replaced through seams;
   only made-up all-zero ids, as in .env.powerapps.example. */
import { createHash } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../state/accounts', async orig => {
  const real: any = await orig()
  return { ...real, signIn: vi.fn(real.signIn) }
})
vi.mock('../state/store', async orig => {
  const real: any = await orig()
  return { ...real, resetSession: vi.fn(real.resetSession), notify: vi.fn(real.notify) }
})

import * as accounts from '../state/accounts'
import * as store from '../state/store'
import * as auth from '../state/auth'
import * as view from '../state/view'
import { PEOPLE } from '../engine/people'
import { identityKey, setTrialDigestsSeam } from './identity'
import { PA_ANSWER_MAX_MS, paRetryBusy, paState, primePaAnswer, resetPaSignInForTests, retryPaSignIn, setAskSeam, setPaReloadSeam, startPaSignIn } from './signin'
import { noteReopen, REOPEN_KEY, RETRY_MIN_MS } from '../ui/pagedownload'
import { watchSaves } from '../storage/savewait'

const T = '00000000-0000-4000-8000-000000000001'
const ADMIN = '00000000-0000-4000-8000-000000000003'
const MEMBER = '00000000-0000-4000-8000-000000000004'
const OTHER = '00000000-0000-4000-8000-000000000009'
const hex = (t: string, o: string) => createHash('sha256').update(identityKey(t, o)!).digest('hex')
const DIGESTS = { admin: hex(T, ADMIN), member: hex(T, MEMBER) }

/* a player whose answers the test hands over one by one */
function player() {
  const calls: { resolve: (v: unknown) => void; reject: (e: unknown) => void }[] = []
  setAskSeam(() => new Promise((resolve, reject) => { calls.push({ resolve, reject }) }))
  return calls
}
const answer = (tenantId: unknown, objectId: unknown, extra: Record<string, unknown> = {}) => ({ app: {}, host: {}, user: { tenantId, objectId, ...extra } })
/* let every queued promise and the digest run */
const flush = async () => { for (let i = 0; i < 5; i++) await vi.advanceTimersByTimeAsync(0) }

const acct = (id: string) => accounts.ACCOUNTS_LIST.find(a => a.id === id)!
let saved: { list: any[]; people: Record<string, any> }

beforeEach(() => {
  vi.useFakeTimers()
  /* the browser's digest, answered at once: the real one runs on Node's worker threads, which the fake clock's flush
     does not wait for, so on a busy machine an answer's digest landed after the test looked (seen 7 Dec 26, chat 309).
     identity.test.ts holds that this digest and the browser's own agree. */
  vi.stubGlobal('crypto', { subtle: { digest: async (_alg: string, data: Uint8Array) => {
    const b = createHash('sha256').update(data).digest()
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
  } } })
  resetPaSignInForTests()
  setTrialDigestsSeam(() => DIGESTS)
  store.resetSession(null)
  saved = {
    list: accounts.ACCOUNTS_LIST.map(a => ({ ...a })),
    people: { stiff: { ...(PEOPLE as any).stiff }, bane: { ...(PEOPLE as any).bane } },
  }
  vi.mocked(store.resetSession).mockClear()
  vi.mocked(accounts.signIn).mockClear()
  try { sessionStorage.clear() } catch { /* none */ }
})
afterEach(() => {
  /* the accounts and the two people put back exactly as they were */
  accounts.ACCOUNTS_LIST.splice(0, accounts.ACCOUNTS_LIST.length, ...saved.list)
  Object.assign((PEOPLE as any).stiff, saved.people.stiff); delete (PEOPLE as any).stiff.archived
  Object.assign((PEOPLE as any).bane, saved.people.bane); delete (PEOPLE as any).bane.archived
  ;(PEOPLE as any).stiff = saved.people.stiff; (PEOPLE as any).bane = saved.people.bane
  resetPaSignInForTests()
  setTrialDigestsSeam(null)
  store.resetSession(null)
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function signInWith(a: unknown) {
  const calls = player()
  primePaAnswer()
  const done = startPaSignIn()
  calls[0].resolve(a)
  await flush()
  await done
}

describe('(a) the match', () => {
  it('the admin pair opens Saber (acad / stiff, admin); the member pair Ranger (acus / bane, member) — D3365', async () => {
    await signInWith(answer(T, ADMIN))
    expect(paState()).toBe('in')
    expect(auth.SESSION).toMatchObject({ user: 'acad', pid: 'stiff', role: 'admin' })
    store.resetSession(null); resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
    await signInWith(answer(T, MEMBER))
    expect(auth.SESSION).toMatchObject({ user: 'acus', pid: 'bane', role: 'main' })
  })
  it('another tenant, another object id, or the two swapped are refused', async () => {
    for (const a of [answer(OTHER, ADMIN), answer(T, OTHER), answer(ADMIN, T)]) {
      resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
      await signInWith(a)
      expect(paState()).toBe('refused')
      expect(auth.SESSION).toBeNull()
    }
  })
  it('the pair in capitals, with spaces or in braces still matches; an id that is not a GUID is refused', async () => {
    await signInWith(answer(` ${T.toUpperCase()} `, `{${ADMIN.toUpperCase()}}`))
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
    store.resetSession(null); resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
    await signInWith(answer(T, 'admin'))
    expect(paState()).toBe('refused')
  })
  it("the names are never read: an admin's name with unknown ids is refused, the right ids with any name get in", async () => {
    const throwing = (o: string) => {
      const u: any = { tenantId: T, objectId: o }
      for (const k of ['fullName', 'userPrincipalName', 'systemUserId']) Object.defineProperty(u, k, { get() { throw new Error(`${k} read`) } })
      return { app: {}, host: {}, user: u }
    }
    await signInWith(throwing(OTHER))
    expect(paState()).toBe('refused')
    resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
    await signInWith(throwing(ADMIN))
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
  })
  it('the account renamed on Admin → Users still gets in: the match is the account id', async () => {
    acct('acad').name = 'saber-renamed'
    await signInWith(answer(T, ADMIN))
    expect(auth.SESSION).toMatchObject({ user: 'acad', pid: 'stiff' })
  })
  it('with no digests built in (a build without the private file) nobody gets in', async () => {
    setTrialDigestsSeam(() => ({ admin: '', member: '' }))
    await signInWith(answer(T, ADMIN))
    expect(paState()).toBe('refused')
    expect(auth.SESSION).toBeNull()
  })
})

describe('(b) no ghost — each lands on an off session with no person (D3382: the suspended screen)', () => {
  const offCases: [string, () => void][] = [
    ['the account deleted', () => { const i = accounts.ACCOUNTS_LIST.findIndex(a => a.id === 'acus'); accounts.ACCOUNTS_LIST.splice(i, 1) }],
    ['the account switched off by hand', () => { acct('acus').on = false }],
    ['the account suspended by a posting out', () => { acct('acus').on = false; acct('acus').offBy = 'po' }],
    ['the person archived', () => { (PEOPLE as any).bane = { ...(PEOPLE as any).bane, archived: true } }],
    ['the person deleted', () => { (PEOPLE as any).bane = { ...(PEOPLE as any).bane, deleted: true } }],
    ['the account relinked to another person', () => { acct('acus').pid = 'stiff' }],
  ]
  for (const [what, make] of offCases) {
    it(what, async () => {
      make()
      await signInWith(answer(T, MEMBER))
      expect(paState()).toBe('in')
      expect(auth.SESSION).toMatchObject({ role: 'off', pid: null })
    })
  }
  it('an account suspended after a good sign-in turns the session off on the next check (sessionNow, as today)', async () => {
    await signInWith(answer(T, MEMBER))
    expect(auth.SESSION).toMatchObject({ user: 'acus', role: 'main' })
    acct('acus').on = false
    expect(accounts.sessionNow()).toMatchObject({ role: 'off', pid: null })
  })
})

describe('(c) the one session path', () => {
  it('a good answer calls resetSession once, the view left by a last session cleared, ME his person', async () => {
    view.setPage('admin')
    await signInWith(answer(T, ADMIN))
    expect(vi.mocked(store.resetSession)).toHaveBeenCalledTimes(1)
    expect(vi.mocked(store.resetSession).mock.calls[0][0]).toMatchObject({ user: 'acad', pid: 'stiff' })
    expect(view.CURPAGE).not.toBe('admin')
    expect(auth.ME).toBe('stiff')
  })
  it('never signs in by name and password', async () => {
    await signInWith(answer(T, ADMIN))
    expect(vi.mocked(accounts.signIn)).not.toHaveBeenCalled()
  })
})

describe('(d) two pages, late and stale answers', () => {
  it('no answer for 10 s → noanswer; at 9.9 s still waiting (D3381: the claw alone meanwhile — the first paint held)', async () => {
    player(); primePaAnswer()
    let done = false
    void startPaSignIn().then(() => { done = true })
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS - 100)
    expect(paState()).toBe('waiting')
    expect(done, 'boot() still holds the first paint: nothing but the start-up claw is on screen').toBe(false)
    await vi.advanceTimersByTimeAsync(100)
    expect(paState()).toBe('noanswer')
    expect(done).toBe(true)
  })
  it('an answer at 11 s changes nothing', async () => {
    const calls = player(); primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS + 1000)
    calls[0].resolve(answer(T, ADMIN)); await flush()
    expect(paState()).toBe('noanswer')
    expect(auth.SESSION).toBeNull()
  })
  it('Retry then an answer → in; Retry with no answer for 10 s → noanswer again', async () => {
    const calls = player(); primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    retryPaSignIn()
    expect(paState()).toBe('waiting')
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    expect(paState()).toBe('noanswer')
    retryPaSignIn()
    calls[2].resolve(answer(T, MEMBER)); await flush()
    expect(paState()).toBe('in')
    expect(auth.SESSION).toMatchObject({ user: 'acus' })
  })
  it("attempt 1's answer arriving while attempt 2 waits is ignored; attempt 2's own answer gets in", async () => {
    const calls = player(); primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    retryPaSignIn()
    calls[0].resolve(answer(T, OTHER)); await flush()
    expect(paState()).toBe('waiting')
    calls[1].resolve(answer(T, ADMIN)); await flush()
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
  })
  it('an unknown account → refused; Retry does nothing there', async () => {
    await signInWith(answer(T, OTHER))
    expect(paState()).toBe('refused')
    retryPaSignIn()
    expect(paState()).toBe('refused')
  })
  it('a refusal by the player, or the library failing to load → noanswer at once', async () => {
    const calls = player(); primePaAnswer(); void startPaSignIn()
    calls[0].reject({ status: 2, detail: 'whatever the player sends' }); await flush()
    expect(paState()).toBe('noanswer')
    resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
    setAskSeam(() => Promise.reject(new Error('no Power Apps library in this build')))
    primePaAnswer(); await startPaSignIn()
    expect(paState()).toBe('noanswer')
  })
  it('no crypto.subtle in this browser → noanswer', async () => {
    vi.stubGlobal('crypto', {})
    await signInWith(answer(T, ADMIN))
    expect(paState()).toBe('noanswer')
  })
  it('an empty answer (none at all) → noanswer: the library keeps no empty answer, so Retry may get in (his D3386)', async () => {
    for (const a of [null, undefined]) {
      resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
      await signInWith(a)
      expect(paState()).toBe('noanswer')
    }
  })
  it('an answer with no user, or no ids → refused (Retry would get the same answer; D3383, narrowed by D3386)', async () => {
    for (const a of [{ app: {}, host: {} }, answer(undefined, undefined)]) {
      resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
      await signInWith(a)
      expect(paState()).toBe('refused')
    }
  })
  it('the first ask’s answer, landing after a Retry’s ask has signed him in, is dropped as an older attempt’s: no second session', async () => {
    /* a second answer that really arrives (Astra's round-3 read, 10 Dec 26: a promise answers once, so resolving the
       same one again delivered nothing): the first ask goes unanswered past the clock, the Retry's ask signs him in,
       and only then does the first ask's answer land — for the other account */
    const calls = player(); primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    retryPaSignIn()
    calls[1].resolve(answer(T, ADMIN)); await flush()
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
    vi.mocked(store.resetSession).mockClear()
    /* signed in, so Retry does nothing at all — no fresh page, no new ask (Astra's read of T2, 9 Dec 26, finding 3) */
    let reloads = 0
    setPaReloadSeam(() => { reloads++ })
    retryPaSignIn()
    expect(reloads).toBe(0)
    expect(calls).toHaveLength(2)
    calls[0].resolve(answer(T, MEMBER)); await flush()
    expect(vi.mocked(store.resetSession)).not.toHaveBeenCalled()
    expect(auth.SESSION).toMatchObject({ user: 'acad' })
    expect(paState()).toBe('in')
  })
  it('startPaSignIn resolves on every outcome and never rejects', async () => {
    for (const run of [
      async (c: any[]) => { c[0].resolve(answer(T, ADMIN)) },
      async (c: any[]) => { c[0].resolve(answer(T, OTHER)) },
      async (c: any[]) => { c[0].reject(new Error('x')) },
      async () => { await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS) },
    ]) {
      resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS); store.resetSession(null)
      const calls = player(); primePaAnswer()
      const p = startPaSignIn()
      await run(calls); await flush()
      await expect(p).resolves.toBeUndefined()
    }
  })
  /* Astra's read of T2, 9 Dec 26, finding 2: a second caller while the first still waits was answered at once, so it
     could have gone on to the first paint before the outcome */
  it('a second startPaSignIn while the first still waits settles with it, on every outcome — one ask, at most one session', async () => {
    const outcomes: [string, (c: any[]) => Promise<void>, string, number][] = [
      ['a good answer', async c => { c[0].resolve(answer(T, ADMIN)) }, 'in', 1],
      ['a refusal', async c => { c[0].resolve(answer(T, OTHER)) }, 'refused', 0],
      ['a rejection', async c => { c[0].reject(new Error('x')) }, 'noanswer', 0],
      ['the clock', async () => { await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS) }, 'noanswer', 0],
    ]
    for (const [what, run, end, sessions] of outcomes) {
      resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS); store.resetSession(null)
      vi.mocked(store.resetSession).mockClear()
      const calls = player(); primePaAnswer()
      const seen: string[] = []
      void startPaSignIn().then(() => { seen.push('first:' + paState()) })
      void startPaSignIn().then(() => { seen.push('second:' + paState()) })
      await flush()
      expect(paState(), what).toBe('waiting')
      expect(seen, `${what}: neither caller is answered while Microsoft is still awaited`).toEqual([])
      await run(calls); await flush()
      expect(seen, what).toEqual(['first:' + end, 'second:' + end])
      expect(calls, `${what}: Microsoft asked once`).toHaveLength(1)
      expect(vi.mocked(store.resetSession), what).toHaveBeenCalledTimes(sessions)
    }
  })
  it('a startPaSignIn once the outcome is known is answered at once', async () => {
    await signInWith(answer(T, ADMIN))
    await expect(startPaSignIn()).resolves.toBeUndefined()
    expect(paState()).toBe('in')
  })
  /* the round-2 security read, 10 Dec 26, finding 2: a fault while a listed account's session is being made was caught
     by nothing — the claw stood the whole ten seconds over a half-made session */
  it('a fault while the session is being made: the Retry page at once, no half-made session, nothing uncaught, one fixed line', async () => {
    const uncaught: unknown[] = []
    const onUncaught = (e: unknown) => { uncaught.push(e) }
    process.on('unhandledRejection', onUncaught)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const real = vi.mocked(store.resetSession).getMockImplementation()!
      /* the session is set, then the step fails part-way */
      vi.mocked(store.resetSession).mockImplementationOnce((s: any) => { real(s); throw new Error('a fault part-way') })
      const calls = player(); primePaAnswer()
      let done = false
      void startPaSignIn().then(() => { done = true })
      calls[0].resolve(answer(T, ADMIN, { fullName: 'A Name Never Logged' })); await flush()
      expect(paState(), 'without the ten-second clock').toBe('noanswer')
      expect(done, 'the first paint is let go').toBe(true)
      expect(auth.SESSION, 'no half-made session left behind').toBeNull()
      expect(warn.mock.calls).toEqual([['TALON: the sign-in could not be finished']])
      /* Node reports an uncaught failed promise a turn of its loop later: on the real clock */
      vi.useRealTimers()
      await new Promise(res => setTimeout(res, 30))
      expect(uncaught).toEqual([])
    } finally {
      process.off('unhandledRejection', onUncaught)
      warn.mockRestore()
    }
  })
  /* Astra's round-3 read, 10 Dec 26, finding 1: the waiting start-up was let go BEFORE the screen was told, so a fault
     in that telling came after start-up had gone on with a session — which was then cleared with the state left 'in'
     (Retry reloading, not asking). Every way out now tells the screen first; a fault there ends as "hasn't answered",
     with no session, and only then is start-up let go. One case a way out: the answer, the refusal, the clock. */
  describe('a fault in telling the screen, on each way out', () => {
    /* the state each way out has reached when it tells the screen: the fault below is thrown only then — and, for the
       answer, only with the session made — so it is provably the telling's own, never one raised earlier by something
       the session's making calls (the round-4 Opus read, 10 Dec 26, finding 4) */
    const ways: [string, 'in' | 'refused' | 'noanswer', (c: any[]) => Promise<void>][] = [
      ['a listed account’s answer', 'in', async c => { c[0].resolve(answer(T, ADMIN)); await flush() }],
      ['a refusal', 'refused', async c => { c[0].resolve(answer(T, OTHER)); await flush() }],
      ['the clock', 'noanswer', async () => { await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS) }],
    ]
    /* and again with the console itself failing: the fault's one line must not be able to stop the recovery (the
       round-4 reads, 10 Dec 26 — Astra 1, Opus 3: start-up then waited for ever under the claw) */
    for (const consoleFails of [false, true]) for (const [what, reached, run] of ways) {
      it(`${what}${consoleFails ? ', the console failing too' : ''}: start-up sees "hasn't answered" and no session; nothing uncaught; Retry asks again`, async () => {
        const uncaught: unknown[] = []
        const onUncaught = (e: unknown) => { uncaught.push(e) }
        process.on('unhandledRejection', onUncaught)
        process.on('uncaughtException', onUncaught)
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => { if (consoleFails) throw new Error('the console failed') })
        try {
          const calls = player(); primePaAnswer()
          const seen: unknown[] = []
          void startPaSignIn().then(() => { seen.push(paState(), auth.SESSION) })
          await flush()
          let thrown = 0
          vi.mocked(store.notify).mockImplementation(() => {
            if (thrown === 0 && paState() === reached && (reached !== 'in' || auth.SESSION)) { thrown++; throw new Error('a fault in the repaint') }
          })
          await run(calls)
          expect(thrown, 'the fault was raised in the telling itself').toBe(1)
          expect(seen, 'what start-up sees the moment it is let go').toEqual(['noanswer', null])
          expect(paState()).toBe('noanswer')
          expect(auth.SESSION).toBeNull()
          if (!consoleFails) expect(warn.mock.calls).toEqual([['TALON: the sign-in could not be finished']])
          let reloads = 0
          setPaReloadSeam(() => { reloads++ })
          retryPaSignIn()
          expect([reloads, calls.length, paState()], 'Retry asks Microsoft again; no fresh page').toEqual([0, 2, 'waiting'])
          vi.useRealTimers()
          await new Promise(res => setTimeout(res, 30))
          expect(uncaught).toEqual([])
        } finally {
          process.off('unhandledRejection', onUncaught)
          process.off('uncaughtException', onUncaught)
          vi.mocked(store.notify).mockReset()
          vi.mocked(store.notify).mockImplementation((await vi.importActual<any>('../state/store')).notify)
          warn.mockRestore()
        }
      })
    }
    it('a refusal by the player, the console failing: still the Retry page, start-up let go, nothing uncaught', async () => {
      const uncaught: unknown[] = []
      const onUncaught = (e: unknown) => { uncaught.push(e) }
      process.on('unhandledRejection', onUncaught)
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => { throw new Error('the console failed') })
      try {
        const calls = player(); primePaAnswer()
        let done = false
        void startPaSignIn().then(() => { done = true })
        calls[0].reject(new Error('refused by the player')); await flush()
        expect([paState(), done]).toEqual(['noanswer', true])
        vi.useRealTimers()
        await new Promise(res => setTimeout(res, 30))
        expect(uncaught).toEqual([])
      } finally {
        process.off('unhandledRejection', onUncaught)
        warn.mockRestore()
      }
    })
  })
  /* the round-4 Opus read, 10 Dec 26, finding 5: a fault in the repaint when the busy round ends left the button busy
     and unpressable until something else repainted */
  it('the busy round after a press that could not reload: its end is told again if the telling faults', async () => {
    watchSaves({ status: 'failed' } as any)
    try {
      retryPaSignIn()
      expect(paRetryBusy()).toBe(true)
      vi.mocked(store.notify).mockClear()
      vi.mocked(store.notify).mockImplementationOnce(() => { throw new Error('a fault in the repaint') })
      await vi.advanceTimersByTimeAsync(RETRY_MIN_MS)
      expect(paRetryBusy(), 'the round is over').toBe(false)
      expect(vi.mocked(store.notify), 'told once, and it faulted').toHaveBeenCalledTimes(1)
      await vi.advanceTimersByTimeAsync(1000)
      expect(vi.mocked(store.notify), 'told again, so the button comes back').toHaveBeenCalledTimes(2)
    } finally {
      watchSaves(null)
      vi.mocked(store.notify).mockReset()
      vi.mocked(store.notify).mockImplementation((await vi.importActual<any>('../state/store')).notify)
    }
  })
})

/* his D3456, 9 Dec 26: a Retry pressed while a save still waits must reload the page, which is never done over an
   unsaved change — so the reload is owed, and made by itself the moment the save lands, with nothing more to press */
describe('(e2) the fresh page a Retry could not make while a save waited is owed, and made once the save lands', () => {
  /* a saver the test moves by hand: its state, and the listeners savewait.ts onSavesLanded hangs on it */
  function saver(status: string) {
    const fns = new Set<() => void>()
    const p = { status, onStatus: (fn: () => void) => { fns.add(fn); return () => { fns.delete(fn) } } }
    watchSaves(p as any)
    return { set: (to: string) => { p.status = to; for (const fn of [...fns]) fn() }, listeners: () => fns.size }
  }
  let reloads = 0
  beforeEach(() => { reloads = 0; setPaReloadSeam(() => { reloads++ }) })
  afterEach(() => { watchSaves(null) })

  it('the save landing makes exactly one fresh page, by itself, the button never left grey waiting for it (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    expect([reloads, paRetryBusy()]).toEqual([0, true])
    await vi.advanceTimersByTimeAsync(RETRY_MIN_MS)
    expect([reloads, paRetryBusy()], 'the round over, the save still waiting: pressable, nothing reloaded').toEqual([0, false])
    sv.set('saving')
    expect(reloads, 'on its way is not landed').toBe(0)
    sv.set('saved')
    expect(reloads, 'landed: the page carries on by itself').toBe(1)
    sv.set('unsaved'); sv.set('saved')
    expect([reloads, sv.listeners()], 'owed once, made once').toEqual([1, 0])
  })
  it('a save that lands inside the grey round makes the fresh page at once (D3456)', () => {
    const sv = saver('unsaved')
    retryPaSignIn()
    sv.set('saved')
    expect(reloads).toBe(1)
  })
  it('a save that lands after someone is signed in makes no fresh page (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    store.resetSession({ name: 'ad', role: 'admin', pid: 'stiff' } as any)
    expect(auth.SESSION).toBeTruthy()
    sv.set('saved')
    expect(reloads).toBe(0)
  })
  it('two presses while the save waits make one fresh page (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    retryPaSignIn()
    await vi.advanceTimersByTimeAsync(RETRY_MIN_MS)
    retryPaSignIn()
    expect(sv.listeners(), 'listened for once').toBe(1)
    sv.set('saved')
    expect(reloads).toBe(1)
  })
  it('the sign-in having moved on to asking Microsoft, the save landing makes no fresh page (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    player(); primePaAnswer(); void startPaSignIn()
    expect(paState()).toBe('waiting')
    sv.set('saved')
    expect(reloads).toBe(0)
  })
  it('a press once the save has landed makes its one fresh page, and nothing is owed after it (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    /* landed without the saver saying so through its listeners */
    watchSaves({ status: 'saved' } as any)
    retryPaSignIn()
    expect([reloads, sv.listeners()]).toEqual([1, 0])
  })
  /* Astra's read of 495d8c09d (9 Dec 26, finding 1): once the owed fresh page is on its way, a press before the new page
     replaces this one asked for it a second time — on a slow line that restarts the loading */
  it('a press after the owed fresh page has started asks for no second one (D3456)', async () => {
    const sv = saver('failed')
    retryPaSignIn()
    await vi.advanceTimersByTimeAsync(RETRY_MIN_MS)
    sv.set('saved')
    expect(reloads).toBe(1)
    retryPaSignIn()
    retryPaSignIn()
    expect(reloads, 'the page already on its way').toBe(1)
  })
  it('a press after an at-once fresh page asks for no second one either (D3456)', () => {
    saver('saved')
    retryPaSignIn()
    retryPaSignIn()
    expect(reloads).toBe(1)
  })
  it('a fresh page the browser called off leaves the button working again after a while (D3456)', async () => {
    saver('saved')
    retryPaSignIn()
    await vi.advanceTimersByTimeAsync(10_001)
    retryPaSignIn()
    expect(reloads, 'never dead for good').toBe(2)
  })
})

describe('(f) the page a failed-download Retry asked to reopen (D1635)', () => {
  /* a note written by an earlier page: this page's own noteReopen marks it as its own, so the note is written raw */
  const note = (page: string, at = Date.now()) => sessionStorage.setItem(REOPEN_KEY, JSON.stringify({ page, at }))
  it('a fresh note + a good answer → that page opens; the note is gone', async () => {
    note('leavewar')
    await signInWith(answer(T, ADMIN))
    expect(view.CURPAGE).toBe('leavewar')
    expect(sessionStorage.getItem(REOPEN_KEY)).toBeNull()
  })
  /* Astra's round-4 read, 10 Dec 26, finding 3: the note was used up before the screen was told, so a fault there lost
     the page — the Retry that then got in opened the first page */
  it('a fresh note + a good answer whose telling faults → the note is kept as it was; the Retry that gets in opens the page, once', async () => {
    const at = Date.now() - 60_000
    note('tracker', at)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const calls = player(); primePaAnswer(); void startPaSignIn()
      await flush()
      let thrown = 0
      vi.mocked(store.notify).mockImplementation(() => {
        if (thrown === 0 && paState() === 'in' && auth.SESSION) { thrown++; throw new Error('a fault in the repaint') }
      })
      calls[0].resolve(answer(T, ADMIN)); await flush()
      expect([thrown, paState(), auth.SESSION]).toEqual([1, 'noanswer', null])
      expect(JSON.parse(sessionStorage.getItem(REOPEN_KEY)!), 'the note as it was written, its age with it').toEqual({ page: 'tracker', at })
      expect(view.CURPAGE, 'nobody is in, so no page was opened').not.toBe('tracker')
      retryPaSignIn(); calls[1].resolve(answer(T, ADMIN)); await flush()
      expect(auth.SESSION).toMatchObject({ user: 'acad' })
      expect(view.CURPAGE).toBe('tracker')
      expect(sessionStorage.getItem(REOPEN_KEY), 'used once').toBeNull()
      /* and not a second time: a later sign-in on a fresh state opens the first page */
      store.resetSession(null); resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
      await signInWith(answer(T, ADMIN))
      expect(view.CURPAGE).not.toBe('tracker')
    } finally {
      vi.mocked(store.notify).mockReset()
      vi.mocked(store.notify).mockImplementation((await vi.importActual<any>('../state/store')).notify)
      warn.mockRestore()
    }
  })
  it('a fresh note + an off result → the note is gone, the page not used', async () => {
    note('tracker'); acct('acad').on = false
    await signInWith(answer(T, ADMIN))
    expect(auth.SESSION).toMatchObject({ role: 'off' })
    expect(view.CURPAGE).not.toBe('tracker')
    expect(sessionStorage.getItem(REOPEN_KEY)).toBeNull()
  })
  it('a fresh note + no answer → the note stays; Retry then a good answer → the page opens', async () => {
    note('tracker')
    const calls = player(); primePaAnswer(); void startPaSignIn()
    await vi.advanceTimersByTimeAsync(PA_ANSWER_MAX_MS)
    expect(sessionStorage.getItem(REOPEN_KEY)).not.toBeNull()
    retryPaSignIn(); calls[1].resolve(answer(T, ADMIN)); await flush()
    expect(view.CURPAGE).toBe('tracker')
  })
  it('a note older than ten minutes, or one written by this same page, opens the first page', async () => {
    note('leavewar', Date.now() - 11 * 60_000)
    await signInWith(answer(T, ADMIN))
    expect(view.CURPAGE).not.toBe('leavewar')
    store.resetSession(null); resetPaSignInForTests(); setTrialDigestsSeam(() => DIGESTS)
    noteReopen('leavewar')
    await signInWith(answer(T, ADMIN))
    expect(view.CURPAGE).not.toBe('leavewar')
  })
})
