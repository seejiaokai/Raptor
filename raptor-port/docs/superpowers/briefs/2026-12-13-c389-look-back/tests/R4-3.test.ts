// @vitest-environment jsdom
import { createElement } from 'react'
import { act, fireEvent, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { bootApp } from '../boot'
import { HOOKS } from '../engine/hooks'
import { accountById, updateAccount } from '../state/accounts'
import { pickSquadron } from '../state/pick'
import { BrowserBackend } from '../storage/browser'
import { ACCT, PID, signInAs } from '../test-support/msq-world'
import { UsersPanel } from '../ui/UsersPanel'

// A new module graph leaves the already-open row and its command history untouched.
async function openTab(storage: Storage) {
  vi.resetModules()
  const { bootApp } = await import('../boot')
  const { BrowserBackend } = await import('../storage/browser')
  const { signInAs } = await import('../test-support/msq-world')
  const accounts = await import('../state/accounts')
  const { postman } = await bootApp(new BrowserBackend(storage))
  return { signInAs, accounts, postman }
}

async function suspend(storage: Storage) {
  const other = await openTab(storage)
  other.signInAs('kestrel')
  expect(other.accounts.updateAccount(ACCT.osprey, { on: false })).toBeNull()
  await other.postman.flush()
  expect(other.postman.status).toBe('saved')
  const check = await openTab(storage)
  expect(check.accounts.accountById(ACCT.osprey)!.on).toBe(false)
}

it('D3101, D3167 — neither an open row nor an unrelated first save can reverse a suspension', async () => {
  const { postman } = await bootApp(new BrowserBackend())
  signInAs('saber')
  await pickSquadron('u149')
  const original = 'osprey@mail'
  expect(updateAccount(ACCT.osprey, { name: original })).toBeNull()
  await postman.flush()
  const toast = vi.spyOn(HOOKS, 'toast').mockImplementation(() => {})
  const page = render(createElement(UsersPanel, { shown: true }))
  const field = (selector: string) => page.container.querySelector<HTMLInputElement>(selector)!
  try {
    await act(async () => { fireEvent.click(field(`[data-person="${PID.osprey}"] .acc-tap`)) })
    expect(field('#accEdName').value).toBe(original)
    await act(async () => { fireEvent.change(field('#accEdName'), { target: { value: 'edited@mail' } }) })
    expect(field('#accEdName').value).toBe('edited@mail')
    await suspend(localStorage)
    expect(accountById(ACCT.osprey)!.on, 'the open row is stale').toBe(true)
    toast.mockClear()
    await act(async () => { fireEvent.click(field('#accEdSave')) })
    await postman.flush()
    const reload = await openTab(localStorage)
    const saved = reload.accounts.accountById(ACCT.osprey)!
    expect.soft(saved.on, 'Osprey enabled after saving the open row and reloading').toBe(false)
    expect.soft(saved.name).toBe(original)
    expect.soft(toast.mock.calls.map(([message]) => message))
      .toContain('Osprey’s row changed while it was open, so nothing was saved. Open it again.')
  } finally {
    page.unmount()
    toast.mockRestore()
  }

  // A second, empty Storage gives both copies the starting accounts before any account write.
  const fresh = await openTab(sessionStorage)
  fresh.signInAs('saber')
  await fresh.postman.flush()
  expect(fresh.accounts.accountRowsNow().size).toBe(0)
  await suspend(sessionStorage)
  const person = { cs: 'Nova', ini: 'NV', seat: 'FCP', cat: 'C' }
  expect(fresh.accounts.addPersonAndAccount('nova@mail', person, 'main')).toBeNull()
  await fresh.postman.flush()
  const reload = await openTab(sessionStorage)
  expect(reload.accounts.accountByName('nova@mail')).toMatchObject({ on: true, role: 'main' })
  expect.soft(reload.accounts.accountById(ACCT.osprey)!.on, 'Osprey enabled after adding Nova').toBe(false)
}, 30000)
