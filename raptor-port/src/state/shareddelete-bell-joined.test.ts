// @vitest-environment jsdom
/* A SCHEDULER PUT INTO AN INPUT BY THE VERY SAVE THAT TAKES HIS OWN MAN OFF IT ([ASTRA-LOOK-BACK-FAULTS] R7-1, the blind reads of
   28 Dec 26). His rulings: D4493 — the scheduler who added a man the filer takes off is told, of his own people only;
   D4490 — nobody reads two lines for one press.
   He was not in it before, so today's line said only "You were added", and his man's going was said to nobody. It is said on
   that one line now: "You were added, Outlaw taken off · Ranger".
   The world and the doors: test-support/shareddelete-bell-kit.ts. The other lines: shareddelete-bell.test.ts. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, ACCT } from '../test-support/msq-world'
import { DRIFTER, HEX, HUNTER, NOMAD, OUTLAW, RANGER, SABER, TRIDENT, added, filed, forged, iid, lines, people, the, told, toldWhole } from '../test-support/shareddelete-bell-kit'
import { idsOf } from '../engine/inputs'
import { putPerson, takePerson } from '../engine/inputown'
import { NOTICES, noticeLive, type Notice } from './notices'
import { accountsLoad, updateAccount } from './accounts'
import { unitsLoad } from './units'
import { switchRoleView } from './store'
import { globalRedo, globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const brief = [RANGER, HEX]
const set = (...more: string[]): boolean => people('ranger', [...brief, ...more])
const his = (): Notice[] => NOTICES.filter(n => n.to === SABER)

describe('one line says both (D4493, D4490)', () => {
  it('Ranger takes off the man Saber added and adds Saber: one line; Outlaw is told as today, Hunter nothing', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(set(SABER)).toBe(true)
    expect(toldWhole(SABER)).toEqual(['Safety brief · Tue 21 Jul — You were added, Outlaw taken off · Ranger'])
    expect([told(OUTLAW), told(HUNTER), told(HEX)]).toEqual([['You were taken off · Ranger'], [], ['Saber added, Outlaw taken off · Ranger']])
    expect(lines(), 'an ordinary line of his own, not a scheduler’s').toEqual([])
    const n = his()[0]!
    expect(n).toMatchObject({ iid: iid(), by: RANGER, u: 'u142', what: [{ k: 'in' }, { k: 'rem', who: [OUTLAW] }] })
    signInAs('saber'); switchRoleView(); expect(noticeLive(n), 'it stays in the member view: he is in the input').toBe(true); switchRoleView()
  })
  it('only the people he added: another scheduler’s man is that scheduler’s line, one Ranger put in himself nobody’s; two are named, three counted', () => {
    filed('ranger', brief); added('saber', [OUTLAW, DRIFTER]); added('hunter', [NOMAD])
    expect(people('ranger', [RANGER, SABER])).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['You were added, Outlaw, Drifter taken off · Ranger'], ['Nomad taken off · Ranger']])
    filed('ranger', brief); added('saber', [OUTLAW, DRIFTER, TRIDENT])
    expect(set(SABER)).toBe(true)
    expect(told(SABER)).toEqual(['You were added, 3 people taken off · Ranger'])
  })
  it('both schedulers added as both lose a man: each reads of his own', () => {
    filed('ranger', brief); added('saber', [OUTLAW]); added('hunter', [NOMAD])
    expect(set(SABER, HUNTER)).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['You were added, Outlaw taken off · Ranger'], ['You were added, Nomad taken off · Ranger']])
  })
  it('none where the man taken off was not his, where a scheduler makes the change, or where he is one no longer', () => {
    filed('ranger', [...brief, DRIFTER]); added('hunter', [NOMAD])
    expect(people('ranger', [...brief, NOMAD, SABER])).toBe(true)
    expect(told(SABER)).toEqual(['You were added · Ranger'])
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(people('hunter', [...brief, SABER])).toBe(true)
    expect(told(SABER)).toEqual(['You were added · Hunter'])
    filed('ranger', brief); added('hunter', [OUTLAW])
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull(); unitsLoad(); accountsLoad(); NOTICES.length = 0
    expect(set(HUNTER)).toBe(true)
    expect(told(HUNTER)).toEqual(['You were added · Ranger'])
  })
})

describe('Undo and Redo, and the save check', () => {
  it('the Undo takes the line away with the change, the Redo puts the very same one back', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    signInAs('ranger')
    expect(set(SABER)).toBe(true)
    const bell = structuredClone(NOTICES)
    expect(globalUndo().ok).toBe(true)
    expect([idsOf(the()).map(String), NOTICES]).toEqual([[...brief, OUTLAW], []])
    expect(globalRedo().ok).toBe(true)
    expect([idsOf(the()).map(String), NOTICES]).toEqual([[...brief, SABER], bell])
  })
  /* A save made by hand that drops this line, leaves its second part out, names another man, another day or another meeting in it, or
     makes a second part up is the server's to refuse, as it is for every ordinary line: no press makes one, and the app's own save
     check does not look (his D4182; [SHARED-INPUT-SMALL] (r)). This test asked for that refusal until 28 Dec 26. */
  it('the save check lets the line through as the app writes it (one changed by hand is the server’s to refuse, D4182)', () => {
    filed('ranger', brief); added('saber', [OUTLAW]); signInAs('ranger')
    expect(forged(() => {}, () => { takePerson(the(), OUTLAW); putPerson(the(), SABER, { by: RANGER, at: Date.now() }) })).toEqual({ ok: true, why: '' })
  })
})
