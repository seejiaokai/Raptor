import { expect, it } from 'vitest'
import { ACCOUNTS_LIST, signIn } from '../state/accounts'
import { SIGN, useMsqWorld } from '../test-support/msq-world'

useMsqWorld()

it('D166, D223 — only the original two demo sign-ins check a non-empty password', () => {
  const otherPassword = 'different-demo-value'
  for (const account of ACCOUNTS_LIST) {
    expect(signIn(account.name, '').kind, account.name).toBe('bad')
  }
  for (const who of ['saber', 'ranger'] as const) {
    const [name, pass] = SIGN[who]
    expect(signIn(name, pass).kind).toBe('ok')
    expect(signIn(name, otherPassword).kind, who).toBe('bad')
  }

  for (const who of ['hunter', 'kestrel', 'osprey'] as const) {
    const [name, pass] = SIGN[who]
    expect(signIn(name, pass).kind, who).toBe('ok')
    expect.soft(signIn(name, otherPassword).kind, who + ' with a different non-empty password').toBe('ok')
  }
})
