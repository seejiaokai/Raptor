// @vitest-environment jsdom
/* DESIGN 9, A MOVE OF SQUADRON (no screen saves one yet: state/units.ts setHome is called here as the test world calls it).
   142's meeting of Ranger alone stands on 142's Friday 17 Jul. Ranger is moved to 149 from Thursday 16: the meeting is 149's
   on that Friday, and its row leaves 142's day. 142 presses on the day. Then the move is taken back: the row is back where
   and as it stood. This is the read's finding 2 ("the base keeps the row of an input away with its man"), which the host
   kept out of part 1: design 9 gives it without a line of its own.
   What is NOT given, and stays filed under [MSQ-MOVE-TOLD]: the week is not worked out again at the moment a move is saved
   or taken back — only at the next command. So the row leaves, and comes back, at the first press after the move. */
import { afterEach, expect, it } from 'vitest'
import { withThird, moveMan } from '../test-support/msq-world'
import { stashClear } from '../engine/weekstash'
import { unitsLoad } from '../state/units'
import { B, FRI, day, start, meeting, lay, publish, item, signBox, pic, hid, steps, undoN, oks, report } from './kit9'

withThird()
afterEach(() => { stashClear() })
const order = () => (day(FRI).ground as any[]).map((g: any) => g.src || g.prog).join(' ')
for (const pub of [true, false]) {
  it(`${pub ? 'published' : 'not published'}: Ranger moved to 149, a sign-off and an item on 142's Friday, everything taken back: the row is back where it stood, at the first press after`, () => {
    start(); meeting('solo', { people: [{ p: B }] }); lay(FRI, ['BRIEF', 'solo', 'TAIL']); if (pub) publish(FRI)
    const P0 = pic(FRI), s0 = steps()
    expect(order()).toBe('BRIEF solo TAIL')
    expect(moveMan(B, 'u149')).toMatchObject({ ok: true })
    signBox(FRI); item(FRI, 'NEW')
    expect(order(), 'the meeting is 149’s on Friday: its row is off 142’s day').toBe('BRIEF TAIL NEW')
    expect(hid(FRI).length, 'and the day keeps it').toBe(1)
    const n = steps() - s0
    expect(n, 'the move is a step of his too').toBe(3)
    expect(undoN(n), 'nothing refused').toEqual(oks(n))
    unitsLoad()
    report('move-undone', pub, order(), hid(FRI))
    /* the first press after: any command works the week out (a sign-off, taken back) */
    signBox(FRI); expect(undoN(1)).toEqual(['ok'])
    report('move-after-a-press', pub, order(), hid(FRI))
    expect(order()).toBe('BRIEF solo TAIL')
    expect(pic(FRI).day).toEqual(P0.day)
    if (pub) expect(pic(FRI).list, 'nothing to go out').toEqual(P0.list)
  })
}
