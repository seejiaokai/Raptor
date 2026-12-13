// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import {
  accountByName, accountsLoad, addAccount, addPersonAndAccount, adminNow, approveRequestNew,
  requestAccess, requestByName,
} from '../state/accounts'
import { me } from '../state/perms'
import { unitsLoad } from '../state/units'
import { isAcctNotice, noticesFor, noticeWords, NOTICES } from '../state/notices'
import { hydrate, wirePersist } from '../state/persist'
import { Whiteboard } from '../storage/whiteboard'

useMsqWorld()

it('D3328 — both ways of creating a new admin tell him once who made him an admin, even after reload', () => {
  const wb = new Whiteboard()
  wirePersist(wb)
  const wren = { cs: 'Wren', ini: 'WR', seat: 'FCP', cat: 'C' }
  signInAs('wren@mail')
  expect(requestAccess(wren, 'u149')).toBeNull()
  const request = requestByName('wren@mail')!
  signInAs('kestrel')
  expect(approveRequestNew(request.id, wren, 'admin')).toBeNull()
  expect(addPersonAndAccount('blaze@mail', { ...wren, cs: 'Blaze', ini: 'BZ' }, 'admin')).toBeNull()
  expect(addPersonAndAccount('swift@mail', { ...wren, cs: 'Swift', ini: 'SW' }, 'main')).toBeNull()
  // A new sign-in for an existing person checks both the bell wording and the reload.
  expect(addAccount('merlin@mail', 'mer9', 'admin')).toBeNull()

  function readBell(name: string, admin: boolean) {
    signInAs(name)
    const account = accountByName(name)!
    expect(me()).toBe(account.pid)
    expect(adminNow(account)).toBe(admin)
    return noticesFor(me()).filter(isAcctNotice).map(n => {
      const words = noticeWords(n)
      return words.what + ' · ' + words.who
    })
  }
  const promotion = ['Made an admin of 149 · Kestrel']
  function bells() {
    expect(readBell('merlin@mail', true)).toEqual(promotion)
    expect(readBell('swift@mail', false)).toEqual([])
    return { added: readBell('blaze@mail', true), approved: readBell('wren@mail', true) }
  }
  const first = bells()
  NOTICES.length = 0
  hydrate(wb)
  unitsLoad()
  accountsLoad()
  const afterReload = bells()
  const expected = { added: promotion, approved: promotion }
  const counts = (b: typeof first) => `added ${b.added.length}, approved ${b.approved.length}`
  const summary = `Admin notices at sign-in (${counts(first)}) and after reload (${counts(afterReload)})`
  expect({ first, afterReload }, summary).toEqual({ first: expected, afterReload: expected })
})
