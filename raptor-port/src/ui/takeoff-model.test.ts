/* THE WORDS OF THE QUESTION BEFORE PEOPLE COME OFF, AND OF THE NOTE AFTER "KEEP THEM", every row of their two tables (his D4761, drawings
   10, 10a and 10b, the words cleared by a fresh reader), and when it is asked. In the window: sharedinput-keeps-off.test.tsx. */
import { describe, expect, it } from 'vitest'
import { withThird, signInAs } from '../test-support/msq-world'
import { ALL, AVAIL, DRIFTER, HEX, NOMAD, OUTLAW, RANGER, TALLY, TRIDENT } from '../test-support/shareddelete-bell-kit'
import { keptNote, keptPeople, offAsked, switchDrops, takeOffWords } from './takeoff-model'

withThird()
const THEM = ['Take them off', 'Keep them']

describe('D4761 — the question', () => {
  it.each([
    [[TALLY, DRIFTER], 'Take Drifter and Tally off this input?', '', THEM],
    [[TALLY, OUTLAW, DRIFTER], 'Take 3 people off this input?', 'Drifter, Outlaw and Tally', THEM],
    [[TALLY, DRIFTER, AVAIL], 'Take 2 people and ALL AVAIL off this input?', 'Drifter, Tally and ALL AVAIL', THEM],
    [[HEX, TALLY, DRIFTER], 'Take 3 people off this input?', 'Drifter, Tally and you', THEM],
    [[HEX, AVAIL, TALLY], 'Take 2 people and ALL AVAIL off this input?', 'Tally, ALL AVAIL and you', THEM],
    [[AVAIL, DRIFTER], 'Take Drifter and ALL AVAIL off this input?', '', THEM],
    [[HEX, TALLY], 'Take Tally and yourself off this input?', '', THEM],
    [[HEX, AVAIL], 'Take yourself and ALL AVAIL off this input?', '', THEM],
    [[TALLY], 'Take Tally off this input?', '', ['Take Tally off', 'Keep Tally']],
    [[HEX], 'Take yourself off this input?', '', ['Take me off', 'Keep me']],
    [[AVAIL], 'Take ALL AVAIL off this input?', '', ['Take ALL AVAIL off', 'Keep ALL AVAIL']],
  ])('%j, read by Hex', (off, question, names, [yes, no]) => { signInAs('hex'); expect(takeOffWords(off)).toEqual({ question, names, yes, no }) })
})

describe('D4761 — the note after "Keep them"', () => {
  it.each([
    [[TALLY], 'Tally is picked again.'],
    [[TALLY, DRIFTER], 'Drifter and Tally are picked again.'],
    [[TALLY, OUTLAW, DRIFTER], 'Drifter, Outlaw and Tally are picked again.'],
    [[TALLY, OUTLAW, DRIFTER, HEX], '4 people are picked again.'],
    [[AVAIL], 'ALL AVAIL is picked again.'],
    [[AVAIL, TALLY, DRIFTER], 'Drifter, Tally and ALL AVAIL are picked again.'],
    [[AVAIL, TALLY, DRIFTER, OUTLAW], '3 people and ALL AVAIL are picked again.'],
    [[HEX, TALLY, DRIFTER], 'Drifter, Tally and you are picked again.'],
    [[HEX, TALLY, AVAIL], 'Tally, ALL AVAIL and you are picked again.'],
    [[HEX], 'You are picked again.'],
  ])('%j, read by Hex', (back, words) => {
    signInAs('hex')
    expect([keptNote(back, false), keptNote(back, true)]).toEqual([words, `${words} Nothing is saved yet.`])
  })
})

describe('D4761 — when it is asked, and who comes back', () => {
  const rec = (...ps: string[]) => ({ person: ps[0], people: ps.map(p => ({ p })) })
  it('two or more off an input that holds several; one alone only where the switch dropped him', () => {
    expect(offAsked(rec(HEX, TALLY, DRIFTER), [HEX], [])).toEqual([TALLY, DRIFTER])
    expect(offAsked(rec(HEX, TALLY, DRIFTER), [HEX, TALLY, NOMAD], [])).toEqual([])
    expect(offAsked(rec(HEX, TALLY), [HEX], [TALLY])).toEqual([TALLY])
    expect(offAsked(rec(HEX), [TALLY], [HEX]), 'handed over').toEqual([])
    expect(offAsked(null, [TALLY], [])).toEqual([])
  })
  it('the switch drops all but the first, then whoever stood in the list before the next name; picked again he is dropped no more', () => {
    let s = switchDrops([HEX, TALLY, DRIFTER], [HEX], false, { off: false, out: [] }, 'switch')
    expect(s).toEqual({ off: true, out: [TALLY, DRIFTER] })
    s = switchDrops([HEX], [TALLY], false, s); expect(s.out.sort()).toEqual([DRIFTER, HEX].sort())
    s = switchDrops([TALLY], [TALLY], true, s, 'switch'); expect([s.off, s.out.length]).toEqual([false, 2])
    s = switchDrops([TALLY], [TALLY, HEX], true, s); expect(s.out).toEqual([DRIFTER])
    s = switchDrops([TALLY, HEX], [TALLY], true, s); expect(s.out, 'unpicked by hand').toEqual([DRIFTER])
    expect(switchDrops([HEX], [TALLY], false, { off: false, out: [] }).out, 'an input of one, the switch never on').toEqual([])
  })
  it('a press that says who goes drops nobody unseen; one that says who alone stays speaks for everybody else, whoever the switch dropped too', () => {
    const none = { off: false, out: [] }
    expect(switchDrops([HEX, AVAIL], [HEX], false, none, 'out')).toEqual(none)
    expect(switchDrops([HEX, TALLY], [HEX], false, none, 'only')).toEqual(none)
    expect(switchDrops([HEX, AVAIL], [HEX], false, { off: false, out: [TALLY] }, 'out').out).toEqual([TALLY])
    expect(switchDrops([HEX, OUTLAW], [HEX], false, { off: false, out: [TALLY] }, 'only').out).toEqual([])
    expect(switchDrops([HEX], [TALLY], false, none).out, 'the list after such a press is not the switch’s').toEqual([])
  })
  it('kept beside anyone new; ALL AVAIL and ALL never both (D753)', () => {
    expect(keptPeople([HEX, TRIDENT], [TALLY, DRIFTER])).toEqual([HEX, TRIDENT, TALLY, DRIFTER])
    expect(keptPeople([HEX, ALL], [TALLY, AVAIL])).toEqual([HEX, TALLY, AVAIL])
    expect(keptPeople([HEX, AVAIL], [TALLY, RANGER])).toEqual([HEX, AVAIL, TALLY, RANGER])
  })
})
