// @vitest-environment jsdom
/* THE SCHEDULERS' BELL LINES ABOUT A SHARED INPUT, DRAWN AND TAPPED ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2c — his D4347, D4490, D4493, D4495, D2223). Who is told,
   the words and the save check: state/shareddelete-bell.test.ts. The app is the real one, each man signed in to it. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { FIVE, HEX, HUNTER, KESTREL, OUTLAW, RANGER, SABER, added, deleted, filed, iid, lines, people } from '../test-support/shareddelete-bell-kit'
import { UNIT } from '../engine/unitview'
import { CURPAGE, setPage } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { BELLLIST, INPEDIT } from './pops'
import { NOTICES, type Notice } from '../state/notices'
import { isUnread } from '../state/noticeseen'
import { saveAccess, accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { $, app, doing, press, tid, guardTeardown } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
beforeEach(() => { NOTICES.length = 0 })
afterEach(async () => { vi.restoreAllMocks(); await guardTeardown() })
const appAs = (who: string) => app(who as Parameters<typeof app>[0])
const lineOf = (pid: string): Notice => { const n = lines().find(x => x.to === pid); expect(n, 'the premise: the line').toBeTruthy(); return n! }
/* every note the app says, as it says it (the app wires its own toast as it mounts, so this is laid over it after) */
const hear = () => vi.spyOn(HOOKS, 'toast')

describe('a tap on "Deleted for all 5 people" (D4347, D2223)', () => {
  it('Hunter: the line drawn with its name, day and presser; the tap reads it, says "That input is gone" and goes nowhere', async () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    const n = lineOf(HUNTER)
    await appAs('hunter')
    const say = hear()
    await press($('#notifyBell'), 'the bell')
    const row = tid(`bell-line-${n.id}`)
    expect(row?.querySelector('.bl-name')?.textContent).toBe('Safety brief')
    expect(row?.querySelector('.bl-day')?.textContent).toBe('Tue 21 Jul')
    expect(row?.querySelector('.bl-what')?.textContent).toBe('Deleted for all 5 people · Ranger')
    expect([row?.classList.contains('unread'), isUnread(n, HUNTER)]).toEqual([true, true])
    const at = [UNIT, CURPAGE]
    await press(row, 'the line')
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['That input is gone'])
    expect([isUnread(n, HUNTER), INPEDIT, [UNIT, CURPAGE]]).toEqual([false, null, at])
  })
  it('a Plan holder with his own squadron in view: the same, and 142 is not entered', async () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); unitsLoad(); accountsLoad()
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    const n = lineOf(KESTREL)
    await appAs('kestrel')
    const say = hear(), at = [UNIT, CURPAGE]
    expect(at[0], 'the premise: 149 in view').toBe('u149')
    if (!BELLLIST) await press($('#notifyBell'), 'the bell')
    await press(tid(`bell-line-${n.id}`), 'the line')
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['That input is gone'])
    expect([isUnread(n, PID.kestrel), [UNIT, CURPAGE]]).toEqual([false, at])
  })
})

describe('a tap on "Outlaw taken off" (D4493)', () => {
  it('Hunter: the input\'s own window opens, and the line is read', async () => {
    filed('ranger', [RANGER, HEX]); added('hunter', [OUTLAW]); expect(people('ranger', [RANGER, HEX])).toBe(true)
    const n = lineOf(HUNTER)
    await appAs('hunter')
    await press($('#notifyBell'), 'the bell')
    const row = tid(`bell-line-${n.id}`)
    expect(row?.querySelector('.bl-what')?.textContent).toBe('Outlaw taken off · Ranger')
    await press(row, 'the line')
    expect([String((INPEDIT as any)?.r?.iid ?? (INPEDIT as any)?.iid ?? ''), CURPAGE, isUnread(n, HUNTER)]).toEqual([iid(), 'inputs', false])
  })
  it('a Plan holder with 149 in view: 142 is entered and the input opens there', async () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); unitsLoad(); accountsLoad()
    filed('ranger', [RANGER, HEX]); added('kestrel', [OUTLAW]); expect(people('ranger', [RANGER, HEX])).toBe(true)
    const n = lineOf(KESTREL)
    await appAs('kestrel')
    expect(UNIT, 'the premise: 149 in view').toBe('u149')
    if (!BELLLIST) await press($('#notifyBell'), 'the bell')
    await press(tid(`bell-line-${n.id}`), 'the line')
    expect([UNIT, CURPAGE, INPEDIT != null, isUnread(n, PID.kestrel)]).toEqual(['u142', 'inputs', true, false])
  })
  it('the input deleted since: "That input is gone"', async () => {
    filed('ranger', [RANGER, HEX]); added('hunter', [OUTLAW]); expect(people('ranger', [RANGER, HEX])).toBe(true)
    const n = lineOf(HUNTER)
    expect(deleted('ranger')).toBe(true)
    await appAs('hunter')
    const say = hear()
    await press($('#notifyBell'), 'the bell')
    await press(tid(`bell-line-${n.id}`), 'the line')
    expect([say.mock.calls.map(c => String(c[0])), INPEDIT, isUnread(n, HUNTER)]).toEqual([['That input is gone'], null, false])
  })
})

describe('Admin → Display\'s preview of the bell (D3400, D3071)', () => {
  it('draws the line as the bell does, and nothing in it can be pressed', async () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    await appAs('saber')
    await doing(() => setPage('admin'))
    await press([...document.querySelectorAll('button.adm-cat')].find(b => /Display/.test(b.textContent ?? '')) ?? null, 'Display')
    const box = tid('display-preview')
    expect(box?.hasAttribute('inert')).toBe(true)
    expect([...box!.querySelectorAll('.bl-what')].map(e => e.textContent)).toContain('Deleted for all 5 people · Ranger')
    expect(isUnread(lineOf(SABER), SABER)).toBe(true)
  })
})
