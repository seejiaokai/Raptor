// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, SIGN, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount, signIn, updateAccount } from '../state/accounts'
import { notify, switchUnit } from '../state/store'
import { commandStream } from '../command'
import { getState, worldUnit } from '../leavewar/state/store'
import { availableFor, dayFacts, postOut, postingHeldNote, runPoOutcomes } from '../leavewar/sync'

useMsqWorld()

it('D306 — the last admin stays available until the whole posting can run', () => {
  const today = '2026-07-15'
  // Kestrel hands over to Osprey, who is then the last admin for the second case.
  for (const [who, outcome] of [['kestrel', 'overseas'], ['osprey', 'delete']] as const) {
    const pid = PID[who]
    const [name, pass] = SIGN[who]
    signInAs(who)
    expect(worldUnit()).toBe('u149')
    const status = () => ({
      canSignIn: signIn(name, pass).kind === 'ok',
      pilots: dayFacts(today).availP,
      included: availableFor(today, [600, 660]).includes(pid),
      done: getState().postOuts[pid]?.poDone,
    })
    const before = status()
    expect(before).toMatchObject({ canSignIn: true, included: true })
    expect(before.pilots).toBeGreaterThan(0)
    // A self-delete is refused. The master admin sets this one in 149.
    if (outcome === 'delete') {
      signInAs('saber')
      switchUnit('u149')
      expect(worldUnit()).toBe('u149')
    }
    expect(postOut(pid, today, outcome)).toBe(true)
    for (const step of ['held', 'signed in again']) {
      if (step === 'signed in again') signInAs(who)
      expect(postingHeldNote(pid)).toMatch(/last admin/)
      const held = status()
      expect.soft(held.pilots, outcome + ' ' + step + ' — available pilots').toBe(before.pilots)
      expect.soft(held, outcome + ' ' + step).toEqual(before)
    }
    const completed = () => commandStream().filter(c => c.type === 'lw.postoutRun' && c.changes.length > 0).length
    const runs = completed()
    if (who === 'kestrel') expect(updateAccount(ACCT.osprey, { role: 'admin' })).toBeNull()
    else expect(addPersonAndAccount('wren', { cs: 'Wren', ini: 'WR', seat: 'FCP', cat: 'C' }, 'admin', '2026-07-20')).toBeNull()
    notify()
    runPoOutcomes()
    signInAs(who === 'kestrel' ? 'osprey' : 'wren')
    expect(accountByName(name)?.on).toBeFalsy()
    const after = status()
    expect.soft(after).toMatchObject({ canSignIn: false, included: false, pilots: before.pilots! - 1 })
    expect(postingHeldNote(pid)).toBeNull()
    runPoOutcomes()
    expect(status()).toEqual(after)
    expect(completed() - runs, 'posting runs exactly once').toBe(1)
  }
})
