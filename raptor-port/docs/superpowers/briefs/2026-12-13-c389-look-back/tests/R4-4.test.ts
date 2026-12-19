// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { profileKey } from '../leavewar/state/rows'
import { leavewarAdapter } from '../storage/adapters'

// Load all records afresh for each approver, keeping the earlier copy alive until both have saved.
async function openTab() {
  vi.resetModules()
  const { bootApp } = await import('../boot')
  const { BrowserBackend } = await import('../storage/browser')
  const { signInAs } = await import('../test-support/msq-world')
  const accounts = await import('../state/accounts')
  const { PEOPLE } = await import('../engine/people')
  const { pickSquadron } = await import('../state/pick')
  const { unitRows, todayIso } = await import('../state/units')
  const { postman, wb } = await bootApp(new BrowserBackend())
  return { accounts, signInAs, PEOPLE, pickSquadron, unitRows, todayIso, postman, wb }
}

it('D204, D214, D2324 — one waiting request can create only one person on 149', async () => {
  const mail = 'nova@mail'
  const np = { cs: 'Nova', ini: 'NV', seat: 'FCP', cat: 'C' }
  const first = await openTab()
  first.signInAs(mail)
  expect(first.accounts.requestAccess(np, 'u149')).toBeNull()
  await first.postman.flush()
  const id = first.accounts.requestByName(mail)!.id
  first.signInAs('kestrel')
  const second = await openTab()
  second.signInAs('saber')
  await second.pickSquadron('u149')
  for (const tab of [first, second]) {
    expect(tab.accounts.requestByName(mail)).toMatchObject({ id, unit: 'u149' })
    expect(tab.accounts.accountByName(mail)).toBeUndefined()
  }
  const before = new Set(Object.keys(first.PEOPLE))
  const date = first.todayIso()
  expect(first.accounts.approveRequestNew(id, np, 'main', date)).toBeNull()
  const winner = first.accounts.accountByName(mail)!.pid
  await first.postman.flush()
  expect(first.postman.status).toBe('saved')
  expect(second.accounts.requestByName(mail)?.id).toBe(id)
  const refusal = second.accounts.approveRequestNew(id, { ...np, cs: 'Wren' }, 'main', date)
  await second.postman.flush()

  const reload = await openTab()
  const added = Object.keys(reload.PEOPLE).filter(pid => !before.has(pid))
  expect.soft(added.map(pid => reload.PEOPLE[pid].cs).sort(), 'people saved for one request').toEqual(['Nova'])
  expect.soft(refusal, 'the second approval must be refused').not.toBeNull()
  const { accounts, wb } = reload
  expect(accounts.requestByName(mail)).toBeUndefined()
  expect(wb.get('settings', accounts.REQ_PFX + id)).toBeNull()
  expect.soft(accounts.ACCOUNTS_LIST.filter(a => a.name === mail).map(a => a.pid)).toEqual([winner])
  // The account loader can hide a duplicate sign-in. Count the stored records as well.
  const stored = [...accounts.accountRowsNow().values()].filter(a => a.name === mail)
  expect.soft(stored, 'saved accounts for Nova').toHaveLength(1)
  const homes = reload.unitRows().homes.filter(h => added.includes(h.pid))
  expect.soft(homes).toMatchObject([{ pid: winner, unit: 'u149' }])
  const war = leavewarAdapter(wb, 'u149')
  const postings = added.flatMap(pid => {
    const row = war.read(profileKey(pid))
    return row ? [{ pid, from: JSON.parse(row).post?.from }] : []
  })
  expect.soft(postings).toEqual([{ pid: winner, from: date }])
}, 30000)
