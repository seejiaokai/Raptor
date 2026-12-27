// @vitest-environment jsdom
/* The sign-out join, U1–U5. Use the same saver for the card and the Retry band, as at startup.
   The hour below is an example of a long wait on a shared computer, not a proposed time limit. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { sessionFor, signIn } from '../state/accounts'
import { SESSION } from '../state/auth'
import { docBoot, docPick, docWarning, docWritesWaiting } from '../state/docs'
import { initStore, resetSession } from '../state/store'
import { MemoryBackend } from '../storage/memory'
import { Postman } from '../storage/postman'
import { watchSaves } from '../storage/savewait'
import { Whiteboard } from '../storage/whiteboard'
import { Login } from './Login'
import { freshPageSeam, logOut, setReloadSeam } from './logout'
import { setSaveStatusSource } from './savestatus-source'
import { dropKeptName, KEPT_NAME_KEY } from './signinhold'
import { clearToast, toast, toastLeftMs, toastShowing } from './toast'
import { useVersion } from './useStore'

const hour = 60 * 60_000
const warning = docWarning([])
let host: HTMLDivElement, root: Root, restoreReload: () => void
let backend: MemoryBackend, saver: Postman
const reload = vi.fn(() => SESSION)

function SignInPage() {
  useVersion()
  return SESSION ? null : <Login />
}

beforeAll(() => initStore())
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  await docBoot(null)
  resetSession(null)
  freshPageSeam()
  reload.mockClear()
  restoreReload = setReloadSeam(reload)
  backend = new MemoryBackend()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => { root.unmount() })
  host.remove()
  freshPageSeam()
  setReloadSeam(restoreReload)
  dropKeptName()
  watchSaves(null)
  saver.detach()
  resetSession(null)
  clearToast()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function connect(failed = false) {
  saver = new Postman(backend, failed ? {
    initialFailed: [{ collection: 'settings', id: 'test', value: '1' }],
  } : {})
  setSaveStatusSource(saver)
  watchSaves(saver)
}

async function mount() {
  await act(async () => { root.render(<SignInPage />) })
}
async function advance(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms) })
}
const submit = () => host.querySelector<HTMLButtonElement>('#loginForm button.go')!
async function press(user: string, password: string) {
  await act(async () => {
    for (const [selector, value] of [['#luser', user], ['#lpass', password]]) {
      const input = host.querySelector<HTMLInputElement>(selector)!
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  expect(submit().disabled).toBe(false)
  await act(async () => { submit().click() })
}
async function retry() {
  const button = host.querySelector<HTMLButtonElement>('.saveband button')!
  expect(button.textContent).toBe('Retry')
  await act(async () => { button.click() })
}

/* A group left unfinished at startup. No sign-out on this page, so no reload is owed. */
async function startFailed() {
  backend.failNext(Infinity)
  connect(true)
  await mount()
  expect(saver.status).toBe('failed')
  await press('ad9', 'a9')
}

it('U1 — a failed save at startup allows sign-in or a way to cancel', async () => {
  await startFailed()
  if (!SESSION) {
    await retry()
    await advance(hour)
  }
  expect(saver.status).toBe('failed')
  expect(reload).not.toHaveBeenCalled()
  if (SESSION) {
    expect(SESSION.name).toBe('ad9')
    return
  }
  const cancel = [...host.querySelectorAll<HTMLButtonElement>('button:enabled')]
    .find(b => /cancel|stop waiting|go back/i.test(b.textContent || ''))
  const buttons = [...host.querySelectorAll('button')].map(b => b.textContent + (b.disabled ? ' (disabled)' : ''))
  expect(cancel, `Still signed out with no way to cancel. Buttons: ${buttons.join(', ')}`).toBeDefined()
  await act(async () => { cancel!.click() })
  expect(submit().disabled).toBe(false)
  backend.failNext(0)
  await act(async () => { await saver.flush() })
  expect(saver.status).toBe('saved')
  expect(SESSION).toBeNull()
})

function queueChange() {
  const board = new Whiteboard()
  saver.attach(board)
  board.set('settings', 'test', '1')
  return board
}
function expectKeptCard(name: string) {
  expect(SESSION).toBeNull()
  expect(submit().disabled).toBe(false)
  expect(host.querySelector('#lkept')?.textContent).toBe('Saved. Press Sign in again.')
  expect(host.querySelector<HTMLInputElement>('#luser')?.value).toBe(name)
  expect(host.querySelector<HTMLInputElement>('#lpass')?.value).toBe('')
}

it.each(['fresh page', 'reload stopped'])('U2 — after sign-out and an hour, Retry still needs a fresh Sign in press (%s)', async outcome => {
  connect()
  signInAdmin()
  backend.failNext(Infinity)
  queueChange()
  expect(await logOut()).toBe(true)
  expect(saver.status).toBe('failed')
  await mount()
  await press('ad9', 'a9')
  expect(submit().disabled).toBe(true)
  await advance(hour)
  expect(saver.status).toBe('failed')
  expect(SESSION).toBeNull()
  expect(reload).not.toHaveBeenCalled()
  backend.failNext(0)
  await retry()
  expect(saver.status).toBe('saved')
  expect(reload.mock.results.map(r => r.value)).toEqual([null])
  expect(SESSION, 'Only Retry was pressed after the wait').toBeNull()
  if (outcome === 'fresh page') {
    // A new page has fresh module state and the same tab's stored note.
    const note = sessionStorage.getItem(KEPT_NAME_KEY)!
    expect(JSON.parse(note)).toEqual({ name: 'ad9', at: Date.now() })
    await act(async () => { root.render(null) })
    freshPageSeam()
    dropKeptName()
    sessionStorage.setItem(KEPT_NAME_KEY, note)
    await mount()
  }
  await advance(20_000)
  expect(reload).toHaveBeenCalledOnce()
  expectKeptCard('ad9')
})

function signInAdmin() {
  const result = signIn('ad', 'a')
  expect(result.kind).toBe('ok')
  resetSession(sessionFor(result))
}
async function leaveWithWarning() {
  signInAdmin()
  toast(warning, 'blocked')
  await advance(40)
  expect(await logOut()).toBe(true)
  await mount()
  expect(SESSION).toBeNull()
  expect(toastShowing()?.msg).toBe(warning)
  expect(reload).not.toHaveBeenCalled()
}

it('U3 — a document warning must not leave Sign in asking for another blocked press', async () => {
  backend.failNext(1)
  connect(true)
  await leaveWithWarning()
  await press('ad', 'a')
  expect(submit().disabled).toBe(true)
  expect(toastShowing()?.msg).toBe(warning)
  await retry()
  expect(saver.status).toBe('saved')
  expect(toastLeftMs()).toBeGreaterThan(0)
  expect(reload).not.toHaveBeenCalled()
  // D3953 keeps the warning. Follow the card's instruction if it asks for another press.
  if (!SESSION && !submit().disabled) await press('ad', 'a')
  const cleared = host.querySelector<HTMLInputElement>('#lpass')?.value === ''
  const card = host.querySelector('#loginForm')?.textContent ?? ''
  const stillWaiting = toastShowing()?.msg === warning
  expect(SESSION || !/press sign in again/i.test(card),
    `Card: ${card}. Password cleared: ${cleared}, warning still up: ${stillWaiting}, reloads: ${reload.mock.calls.length}`)
    .toBeTruthy()
})

it.each(['first send', 'Retry'])('U3 — a late send lands on %s, then the warning ends before the reload releases the card', async landing => {
  connect()
  signInAdmin()
  toast(warning, 'blocked')
  await advance(40)
  backend.latency = 100
  if (landing === 'Retry') backend.failNext(1)
  queueChange()
  const out = logOut()
  await advance(0)
  expect(saver.status).toBe('saving')
  await mount()
  await press('ad', 'a')
  expect(submit().disabled).toBe(true)
  expect(host.querySelector('#lheld')?.textContent).toBe('Waiting for the last change on this page to save.')
  await advance(100)
  expect(await out).toBe(true)
  if (landing === 'Retry') {
    // Here the card started listening before sign-out could arrange the reload.
    expect(saver.status).toBe('failed')
    await retry()
    await advance(100)
  }
  expect(saver.status).toBe('saved')
  expect(toastLeftMs()).toBeGreaterThan(0)
  expect(reload).not.toHaveBeenCalled()
  expect(submit().disabled).toBe(true)
  expect(host.querySelector('#lheld, #lkept')).toBeNull()
  await act(async () => { host.querySelector('form')!.requestSubmit() })
  expect(host.querySelector<HTMLInputElement>('#lpass')?.value).toBe('a')
  expect(toastShowing()?.msg).toBe(warning)
  await advance(15_000)
  expect(reload.mock.results.map(r => r.value)).toEqual([null])
  expectKeptCard('ad')
})

it('U3 — text saves before a pending document raises its warning, the card waits through both', async () => {
  connect()
  signInAdmin()
  await docBoot({ load: async () => [], put: () => new Promise<void>((_, reject) => {
    setTimeout(() => reject(new Error('refused')), 500)
  }) })
  docPick([new File(['test'], 'test.pdf', { type: 'application/pdf' })], toast)
  backend.failNext(1)
  queueChange()
  await logOut()
  await mount()
  await press('ad', 'a')
  await retry()
  expect(saver.status).toBe('saved')
  expect(docWritesWaiting()).toBe(1)
  expect(submit().disabled).toBe(true)
  expect(host.querySelector('#lheld, #lkept')).toBeNull()
  await advance(550)
  expect(toastShowing()?.msg).toBe(warning)
  expect(reload).not.toHaveBeenCalled()
  expect(submit().disabled).toBe(true)
  await advance(15_000)
  expect(reload.mock.results.map(r => r.value)).toEqual([null])
  expectKeptCard('ad')
})

it('U2 — belt: a landing with no send, warning wait or reload request releases the card without signing in', async () => {
  connect()
  signInAdmin()
  backend.failNext(1)
  queueChange()
  await logOut()
  await mount()
  await press('ad9', 'a9')
  expect(submit().disabled).toBe(true)
  // Remove sign-out's pending reload behind the mounted card to exercise the fallback.
  freshPageSeam()
  await retry()
  expect(saver.status).toBe('saved')
  expect(reload).not.toHaveBeenCalled()
  expectKeptCard('ad9')
})

// Follow the matrix states through landing, without a second press. In D and W
// the gate alone holds the press. F, Q, S, S2 and R-sent-after hold the card too.
const states = ['N-clean', 'D-document', 'F-failed-text', 'Q-unsent-text', 'S-sending-text',
  'W-warning', 'R-reload-requested', 'S2-sent-after', 'R-sent-after']
it.each(states)('U2 — a held card never produces a session without a press: %s', async state => {
  connect()
  signInAdmin()
  if (state === 'D-document') {
    await docBoot({ load: async () => [], put: () => new Promise<void>(ok => setTimeout(ok, 500)) })
    docPick([new File(['test'], 'test.pdf', { type: 'application/pdf' })], toast)
    expect(docWritesWaiting()).toBe(1)
  }
  if (state === 'W-warning' || state === 'S2-sent-after') {
    toast(warning, 'blocked')
    await advance(40)
  }
  if (state === 'F-failed-text') backend.failNext(1)
  backend.latency = 100
  const board = ['F-failed-text', 'Q-unsent-text', 'S-sending-text'].includes(state) ? queueChange() : null
  const out = logOut()
  await advance(0)
  // A second write during the send is still queued when sign-out finishes.
  if (state === 'Q-unsent-text') board!.set('settings', 'test', '2')
  if (state !== 'S-sending-text') {
    await advance(100)
    await out
  }
  if (state.endsWith('-sent-after')) {
    queueChange()
    await advance(300)
  }
  if (state === 'R-reload-requested') await advance(3000)
  const sending = state === 'S-sending-text' || state.endsWith('-sent-after')
  const failed = state === 'F-failed-text', queued = state === 'Q-unsent-text'
  expect(saver.status).toBe(sending ? 'saving' : failed ? 'failed' : queued ? 'unsaved' : 'saved')
  await mount()
  await press('ad', 'a')
  expect(SESSION).toBeNull()
  expect(submit().disabled).toBe(sending || failed || queued)
  if (failed) await retry()
  await advance(20_000)
  expect(await out).toBe(true)
  expect(saver.status).toBe('saved')
  expect(SESSION).toBeNull()
  expect(reload).toHaveBeenCalledTimes(state === 'R-reload-requested' ? 2 : 1)
  for (const result of reload.mock.results) expect(result.value).toBeNull()
  if (sending || failed || queued) expectKeptCard('ad')
})

it('U4 — a mistyped unknown name clears the warning and reloads without signing in', async () => {
  connect()
  await leaveWithWarning()
  expect(signIn('da', 'a').kind).toBe('new')
  await press('da', 'a')
  expect(toastShowing()).toBeNull()
  expect(document.getElementById('toastEl')).toBeNull()
  expect(reload).toHaveBeenCalledTimes(1)
  expect(SESSION).toBeNull()
})

it('U5 — a save that never answers gives Sign in a message or ends the wait', async () => {
  connect()
  signInAdmin()
  const board = new Whiteboard()
  saver.attach(board)
  board.set('settings', 'test', '1')
  expect(saver.status).toBe('unsaved')
  // The store never answers during the test. Reject only in teardown to release the shared sign-out.
  let abort!: () => void
  const write = vi.spyOn(backend, 'putMany').mockImplementation(() => new Promise<void>((_, reject) => {
    abort = () => reject(new Error('test teardown'))
  }))
  let finished = false
  const out = logOut().then(() => { finished = true })
  try {
    await advance(0)
    expect(write).toHaveBeenCalledOnce()
    expect(saver.status).toBe('saving')
    expect(SESSION).toBeNull()
    await mount()
    await press('ad9', 'a9')
    await advance(hour)
    expect(SESSION).toBeNull()
    expect(reload).not.toHaveBeenCalled()
    const message = host.querySelector('#lheld, .saveband')?.textContent ?? ''
    expect(finished || /waiting for the last change|not saved/i.test(message),
      'After an hour, either sign-out has finished or the card explains the wait').toBe(true)
  } finally {
    abort?.()
    await act(async () => { await out })
  }
})
