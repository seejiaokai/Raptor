// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { signInAs, withThird } from '../test-support/msq-world'
import {
  accountByName, addPersonAndAccount, approveRequestNew, requestAccess, requestByName,
} from '../state/accounts'
import { ME } from '../state/auth'
import { NOTICES, noticesFor, noticeWords } from '../state/notices'
import { homeOn, todayIso } from '../state/units'

withThird()

it('D3328, D2952, D2251 — a new admin sees who made him an admin through either route', () => {
  const person = (cs: string) => ({ cs, ini: 'NV', seat: 'FCP', cat: 'C' })
  signInAs('kestrel')
  const count = NOTICES.length
  expect(addPersonAndAccount('refused@mail', person('Osprey'), 'admin')).toMatch(/taken/)
  expect(accountByName('refused@mail')).toBeUndefined()
  expect(NOTICES).toHaveLength(count)

  for (const [route, cs, role] of [
    ['add', 'Nova', 'admin'], ['approve', 'Wren', 'admin'],
    ['add', 'Zephyr', 'main'], ['approve', 'Frost', 'main'],
  ] as const) {
    const mail = cs.toLowerCase() + '@mail'
    const np = person(cs)
    if (route === 'approve') {
      signInAs(mail)
      expect(requestAccess(np, 'u149')).toBeNull()
      const request = requestByName(mail)!
      signInAs('kestrel')
      expect(approveRequestNew(request.id, np, role, todayIso())).toBeNull()
    } else {
      signInAs('kestrel')
      expect(addPersonAndAccount(mail, np, role, todayIso(), 'u149')).toBeNull()
    }
    signInAs(mail)
    expect(accountByName(mail)).toMatchObject({ pid: ME, role, on: true })
    expect(homeOn(ME, todayIso())).toBe('u149')
    const lines = noticesFor(ME).map(noticeWords).filter(w => w.what.startsWith('Made an admin'))
    expect.soft(lines.map(w => w.who), `${route} — ${cs}’s “Made an admin” bell line`)
      .toEqual(role === 'admin' ? ['Kestrel'] : [])
  }
})
