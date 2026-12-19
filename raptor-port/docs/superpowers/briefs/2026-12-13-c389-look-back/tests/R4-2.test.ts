// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { ACCT, PID } from '../test-support/msq-world'

// Each copy has its own session, account list and saver. Only jsdom's localStorage is shared.
async function openTab() {
  vi.resetModules()
  const { bootApp } = await import('../boot')
  const { BrowserBackend } = await import('../storage/browser')
  const { signInAs } = await import('../test-support/msq-world')
  const accounts = await import('../state/accounts')
  const { homeOn, todayIso } = await import('../state/units')
  const notices = await import('../state/notices')
  const { postman } = await bootApp(new BrowserBackend())
  const ownAdmins = () => accounts.ACCOUNTS_LIST.filter(a =>
    a.on && accounts.isAdminAccount(a) && homeOn(a.pid, todayIso()) === 'u149')
  return { signInAs, accounts, ownAdmins, notices, postman, todayIso }
}

it('D2247 — two stale suspensions must leave 149 one enabled home admin', async () => {
  const first = await openTab()
  first.signInAs('saber')
  expect(first.accounts.saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  expect(first.accounts.updateAccount(ACCT.osprey, { role: 'admin' })).toBeNull()
  await first.postman.flush()
  first.signInAs('kestrel')
  const second = await openTab()
  second.signInAs('osprey')
  for (const tab of [first, second]) {
    expect(tab.ownAdmins().map(a => a.id).sort()).toEqual([ACCT.kestrel, ACCT.osprey].sort())
    expect(tab.accounts.levelIn(ACCT.hunter, 'u149', tab.todayIso())).toBe('admin')
  }

  expect(first.accounts.updateAccount(ACCT.osprey, { on: false })).toBeNull()
  await first.postman.flush()
  expect(first.postman.status).toBe('saved')
  expect(second.accounts.accountById(ACCT.osprey)!.on).toBe(true)
  const refusal = second.accounts.updateAccount(ACCT.kestrel, { on: false })
  await second.postman.flush()

  const reload = await openTab()
  expect(reload.accounts.accountById(ACCT.osprey)!.on).toBe(false)
  expect.soft(reload.ownAdmins().length, 'enabled home admins of 149 after reload').toBe(1)
  expect.soft(refusal, 'the second suspension must be refused').not.toBeNull()
  const { NOTICES, noticeWords } = reload.notices
  const suspended = NOTICES.filter(n => noticeWords(n).what === 'Suspended').map(n => n.to)
  expect.soft(suspended, 'only Osprey should have a suspension on his bell').toEqual([PID.osprey])
}, 30000)
