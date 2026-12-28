// @vitest-environment jsdom
/* WHO FILED AN INPUT, AFTER ITS FILER HAS LEFT: the one function every door asks (perms.ts filerAfter), asked here alone, case by case.
   His rulings: D759 (7) — a scheduler who takes its filer out becomes its filer; D4492 — a filer who takes himself out stays it;
   D4239 — whoever filed it keeps the right whoever else is put in or taken out; D655 — only duties and commitments are filed for others.
   The doors that ask it: shareddelete-handover.test.ts, shareddelete-filergone.test.ts. That no door answers alone: filer-writers.test.ts. */
import { describe, expect, it } from 'vitest'
import { withThird, signInAs, signOut, PID, type Who } from '../test-support/msq-world'
import { HEX, HUNTER, OUTLAW, RANGER, SABER } from '../test-support/shareddelete-bell-kit'
import { accountByName, addPersonAndAccount } from './accounts'
import { filerAfter } from './perms'
import { switchRoleView } from './store'

withThird()
const put = (type: string, by: string | undefined, people: readonly string[], more: Record<string, unknown> = {}) =>
  ({ iid: 'fa1', type, date: 'Jul 21', yr: 2026, allday: true, ...(by ? { by, at: 1 } : {}), people: people.map(p => ({ p, ...(by ? { by, at: 1 } : {}) })), ...more })

describe('it passes to the signed-in scheduler whose press takes its filer out, and to nobody else', () => {
  const ROWS: Array<[string, Who, ReturnType<typeof put>, readonly string[], boolean, string]> = [
    ['Saber takes out Ranger, who filed it: Saber’s (D759 (7))', 'saber', put('Meeting', RANGER, [RANGER, HEX]), [RANGER], false, SABER],
    ['…with Hex too, in one press', 'saber', put('Meeting', RANGER, [RANGER, HEX, OUTLAW]), [HEX, RANGER], false, SABER],
    ['Saber takes out Hex, who did not file it: Ranger’s still (D4239)', 'saber', put('Meeting', RANGER, [RANGER, HEX]), [HEX], false, RANGER],
    ['Ranger, a member, takes himself out: his still (D4492)', 'ranger', put('Meeting', RANGER, [RANGER, HEX]), [RANGER], false, RANGER],
    ['Hex, a member, cannot make it his by a save that takes Ranger out', 'hex' as Who, put('Meeting', RANGER, [RANGER, HEX]), [RANGER], false, RANGER],
    ['Saber takes himself out of his own filing: his still (D4492)', 'saber', put('Meeting', SABER, [SABER, HEX]), [SABER], false, SABER],
    ['Ranger’s own leave, handed to another by Saber: Saber’s', 'saber', put('LL', RANGER, [RANGER]), [RANGER], false, SABER],
    ['a leave Hunter approved on the Leave War, handed on: Hunter approved it', 'saber', put('LL', HUNTER, [HUNTER], { lw: 'a' }), [HUNTER], false, HUNTER],
    ['…and Hunter deleted', 'saber', put('LL', HUNTER, [HEX], { lw: 'a' }), [HUNTER], true, HUNTER],
    ['Ranger deleted, in the meeting he filed or not: the admin’s who deletes him', 'saber', put('Meeting', RANGER, [HEX, OUTLAW]), [RANGER], true, SABER],
    ['…a leave he filed: a leave’s filer has no right to pass on (D655)', 'saber', put('LL', RANGER, [RANGER, HEX]), [RANGER], true, RANGER],
    ['…a medical entry', 'saber', put('ATT C', HUNTER, [HEX]), [HUNTER], true, HUNTER],
    ['…SANS availability, which a member files for himself alone (D658)', 'saber', put('SANS Availability', HUNTER, [HEX]), [HUNTER], true, HUNTER],
    ['somebody else deleted: nothing passes', 'saber', put('Meeting', RANGER, [HEX, OUTLAW]), [HEX], true, RANGER],
  ]
  for (const [what, who, was, leaving, deleted, now] of ROWS) it(what, () => {
    if (who === ('hex' as Who)) signInAs('hex', 'x'); else signInAs(who)
    const image = JSON.stringify(was)
    expect(filerAfter(was, leaving, deleted)).toBe(now)
    expect(JSON.stringify(was), 'it only answers').toBe(image)
  })
  it('nobody signed in, or a scheduler in his member view: it stays', () => {
    const was = put('Meeting', RANGER, [RANGER, HEX])
    signOut(); expect([filerAfter(was, [RANGER]), filerAfter(was, [RANGER], true)]).toEqual([RANGER, RANGER])
    signInAs('saber'); switchRoleView()
    try { expect(filerAfter(was, [RANGER])).toBe(RANGER) } finally { switchRoleView() }
    expect(filerAfter(was, [RANGER]), 'the control: his own view again').toBe(SABER)
  })
  it('at a delete, only where the admin holds the right over the input: 149’s men’s stays under Hunter for a plain 142 admin, and passes to the master admin', () => {
    signInAs('saber')
    expect(addPersonAndAccount('teal', { cs: 'Teal', ini: 'TL', seat: 'FCP', cat: 'C' }, 'admin')).toBeNull()
    const teal = String(accountByName('teal')!.pid)
    const at149 = put('Meeting', HUNTER, [PID.osprey, PID.kestrel]), at142 = put('Meeting', HUNTER, [HEX, OUTLAW])
    expect(filerAfter(at149, [HUNTER], true)).toBe(SABER)
    signInAs('teal')
    expect([filerAfter(at149, [HUNTER], true), filerAfter(at142, [HUNTER], true)]).toEqual([HUNTER, teal])
  })
  it('one with no filer recorded has none after either (D56)', () => {
    signInAs('saber')
    expect([filerAfter(put('Meeting', undefined, [RANGER]), [RANGER]), filerAfter(null, [RANGER])]).toEqual([undefined, undefined])
  })
})
