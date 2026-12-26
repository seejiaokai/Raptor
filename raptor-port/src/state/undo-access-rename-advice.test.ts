// @vitest-environment jsdom
/* A REFUSAL NEVER SENDS HIM TO THE PRESS THAT ENDS THE UNDO IT SPEAKS OF (Fable's blind read of the plan, find 1, 27 Dec 26; the words he approved, D4614).
   Saber (master admin) renames Ranger (142's member) to Rex on 142. On 149 he adds a man called by Ranger's old callsign. Undo on 142 used
   to say "<old> is taken on the roster now — rename one of them first." Done on 149, that rename is a callsign change on another squadron, so by D4590 the
   Undo on 142 ends for good; done on 142, it is itself the next thing Undo takes. So it only says why. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { PID, call, cs, isEnded, rawEnter, start, undo, PEOPLE } from '../test-support/undo-access-kit'
import { addRosterPerson } from '../state/roster-add'
withThird()

describe('a callsign taken since', () => {
  it('the refusal says why and sends him nowhere; the rename he may make on 149 all the same ends it, and he is told so', () => {
    start(); const old = cs(PID.ranger); call(PID.ranger, 'Rex')
    rawEnter('u149'); expect(addRosterPerson({ cs: old, ini: 'NM', seat: 'FCP', cat: 'C' } as any)).toBeNull()
    const neu = Object.keys(PEOPLE as any).find(k => k !== PID.ranger && (PEOPLE as any)[k].cs === old)!
    rawEnter('u142')
    const first = undo()
    expect(first).toBe(`${old} is taken on the roster now, so this can’t be undone.`)
    rawEnter('u149'); call(neu, 'Kite'); rawEnter('u142')
    const then = undo()
    expect([isEnded(then), cs(PID.ranger)], then).toEqual([true, 'Rex'])
  })
})
