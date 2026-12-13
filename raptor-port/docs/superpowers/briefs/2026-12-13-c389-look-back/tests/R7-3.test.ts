// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SESSION } from '../state/auth'
import { docBoot, docPick } from '../state/docs'
import { initStore, resetSession } from '../state/store'
import { onlyDocWritesWaiting, watchSaves } from '../storage/savewait'
import { SIGN, signInAs } from '../test-support/msq-world'
import { Login } from '../ui/Login'
import { freshPageSeam, logOut, setReloadSeam } from '../ui/logout'
import { dropKeptName, KEPT_NAME_KEY } from '../ui/signinhold'
import { clearToast, toast } from '../ui/toast'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

it('D2205, D2322, D3469, D3953 — a successful document-only wait keeps the next name and saved message', async () => {
  initStore()
  freshPageSeam()
  dropKeptName()
  vi.useFakeTimers()
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const reload = vi.fn(() => SESSION)
  const restore = setReloadSeam(reload)
  const field = (selector: string) => host.querySelector<HTMLInputElement>(selector)!
  try {
    signInAs('saber')
    expect(SESSION).toBeTruthy()
    watchSaves({ status: 'saved', flush: async () => {}, onStatus: () => () => {} })
    await docBoot({ load: async () => [], put: () => new Promise<void>(resolve => setTimeout(resolve, 1000)) })
    expect(docPick([new File(['brief'], 'brief.pdf', { type: 'application/pdf' })], toast)).toHaveLength(1)
    expect(await logOut()).toBe(true)
    expect(SESSION).toBeNull()
    expect(onlyDocWritesWaiting()).toBe(true)
    await act(async () => { root.render(createElement(Login)) })

    const [name, password] = SIGN.kestrel
    await act(async () => {
      for (const [selector, value] of [['#luser', name], ['#lpass', password]]) {
        const el = field(selector)
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value)
        el.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })
    await act(async () => { host.querySelector<HTMLFormElement>('#loginForm')!.requestSubmit() })
    expect(host.textContent).not.toContain('Incorrect username or password')
    expect(SESSION).toBeNull()
    expect(reload).not.toHaveBeenCalled()
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
    expect(onlyDocWritesWaiting()).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(reload).toHaveReturnedWith(null)

    // Reset the old page's "wrote here" marker. Carry forward only what the app actually saved.
    await act(async () => { root.render(null) })
    const saved = sessionStorage.getItem(KEPT_NAME_KEY)
    freshPageSeam()
    dropKeptName()
    if (saved !== null) {
      expect(Object.keys(JSON.parse(saved)).sort()).toEqual(['at', 'name'])
      sessionStorage.setItem(KEPT_NAME_KEY, saved)
    }
    await act(async () => { root.render(createElement(Login)) })
    expect(SESSION).toBeNull()
    expect(field('#lpass').value).toBe('')
    expect.soft(field('#luser').value, 'username after the document saved').toBe(name)
    expect(host.querySelector('#loginForm')!.textContent).toContain('Saved. Press Sign in again.')
  } finally {
    await act(async () => { root.unmount() })
    host.remove()
    setReloadSeam(restore)
    freshPageSeam()
    dropKeptName()
    watchSaves(null)
    resetSession(null)
    await docBoot(null)
    clearToast()
    vi.useRealTimers()
  }
})
