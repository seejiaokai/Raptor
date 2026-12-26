// @vitest-environment jsdom
/* THE REFUSAL'S OWN ADVICE ENDS THE UNDO IT SPEAKS OF (Fable's blind read of the plan, find 1, 27 Dec 26). The words wait for him (the plan's section 16, points 8 to
   10): this says how it stands until then, and turns with them.
   Saber (master admin) renames Ranger (142's member) to Rex on 142. On 149 he adds a man called by Ranger's old callsign. Undo on 142 says
   "<old> is taken on the roster now — rename one of them first." He does what it says, on 149. That rename is a callsign change on another squadron,
   so by D4590 the Undo on 142 has ended for good. The sentence told him to do the one thing that ends it. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { PID, call, cs, isEnded, rawEnter, start, undo, PEOPLE } from '../test-support/undo-access-kit'
import { addRosterPerson } from '../state/roster-add'
withThird()

describe('"rename one of them first", followed on another squadron', () => {
  it('today it sends him to the press that ends the very change: he is told so there', () => {
    start(); const old = cs(PID.ranger); call(PID.ranger, 'Rex')
    rawEnter('u149'); expect(addRosterPerson({ cs: old, ini: 'NM', seat: 'FCP', cat: 'C' } as any)).toBeNull()
    const neu = Object.keys(PEOPLE as any).find(k => k !== PID.ranger && (PEOPLE as any)[k].cs === old)!
    rawEnter('u142')
    const first = undo()
    expect(first).toMatch(/rename one of them first/)
    rawEnter('u149'); call(neu, 'Kite'); rawEnter('u142')
    const then = undo()
    expect([isEnded(then), cs(PID.ranger)], then).toEqual([true, 'Rex'])
  })
})
