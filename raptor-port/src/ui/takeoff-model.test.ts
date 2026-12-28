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
    expect(switchDrops([HEX, AVAIL], [HEX], false, none, 'out')).toEqual({ off: true, out: [] })
    expect(switchDrops([HEX, TALLY], [HEX], false, none, 'only')).toEqual({ off: true, out: [] })
    expect(switchDrops([HEX, AVAIL], [HEX], false, { off: false, out: [TALLY] }, 'out').out).toEqual([TALLY])
    expect(switchDrops([HEX, OUTLAW], [HEX], false, { off: false, out: [TALLY] }, 'only').out).toEqual([])
    /* the list such a press leaves drops the one before unseen, as after the switch (D4761; the code read of 29 Dec 26) */
    for (const says of ['out', 'only'] as const) expect(switchDrops([HEX], [TALLY], false, switchDrops([HEX, AVAIL], [HEX], false, none, says)).out, says).toEqual([HEX])
  })
  it('every order of switch, correction, list, face and "Keep them": whoever no press named is asked about, and nobody one named', () => {
    const REC = [HEX, TALLY, AVAIL], WHO = [...REC, DRIFTER]
    /* `unseen`: worked out from the presses alone — who left by one that did not name him, and has not been back */
    interface S { ppl: string[]; sev: boolean; sw: { off: boolean; out: string[] }; unseen: string[]; how: string }
    const step = (s: S, how: string, ppl: string[], sev: boolean, names: 'nobody' | 'who goes' | 'who stays', says?: 'switch' | 'out' | 'only'): S => {
      const left = names === 'nobody' ? s.ppl : []
      const unseen = names === 'who stays' ? [] : [...new Set([...s.unseen, ...left])].filter(p => !ppl.includes(p))
      return { ppl, sev, sw: switchDrops(s.ppl, ppl, sev, s.sw, says), unseen, how: `${s.how}, ${how}` }
    }
    /** every press the picker offers (PeoplePick.tsx) */
    const next = (s: S): S[] => {
      const to = [step(s, 'the switch', s.sev ? s.ppl.slice(0, 1) : s.ppl, !s.sev, 'nobody', 'switch')]
      if (!s.sev) return [...to, ...WHO.filter(p => p !== s.ppl[0]).map(p => step(s, `list ${p}`, [p], false, 'nobody'))]
      for (const p of WHO) {
        const on = s.ppl.includes(p)
        if (!on || s.ppl.length > 1) to.push(step(s, `face ${p}`, on ? s.ppl.filter(x => x !== p) : [...s.ppl, p], true, 'who goes'))
      }
      if (s.ppl.length > 1) {
        const rest = s.ppl.filter(p => p !== AVAIL)
        if (rest.length < s.ppl.length) to.push(step(s, 'out', rest, rest.length > 1, 'who goes', 'out'))
        to.push(step(s, 'only', s.ppl.slice(0, 1), false, 'who stays', 'only'))
      }
      const off = offAsked(rec(...REC), s.ppl, s.sw.out)
      return off.length ? [...to, step(s, 'Keep them', keptPeople(s.ppl, off), true, 'who goes')] : to
    }
    const key = (s: S): string => JSON.stringify([s.ppl, s.sev, s.sw.off, [...s.sw.out].sort(), [...s.unseen].sort()])
    let edge: S[] = [{ ppl: REC, sev: true, sw: { off: false, out: [] }, unseen: [], how: 'opened' }]
    const met = new Set(edge.map(key)), wrong: string[] = []
    while (edge.length) {
      const more: S[] = []
      for (const t of edge.flatMap(next)) {
        const gone = REC.filter(p => !t.ppl.includes(p)), asks = gone.length > 1 || gone.some(p => t.unseen.includes(p))
        if (JSON.stringify(offAsked(rec(...REC), t.ppl, t.sw.out)) !== JSON.stringify(asks ? gone : [])) wrong.push(t.how)
        else if (!met.has(key(t))) { met.add(key(t)); more.push(t) }
      }
      edge = more
    }
    expect(wrong.slice(0, 5)).toEqual([])
    expect(met.size, 'the premise: they were walked').toBeGreaterThan(100)
  })
  it('kept beside anyone new; ALL AVAIL and ALL never both (D753)', () => {
    expect(keptPeople([HEX, TRIDENT], [TALLY, DRIFTER])).toEqual([HEX, TRIDENT, TALLY, DRIFTER])
    expect(keptPeople([HEX, ALL], [TALLY, AVAIL])).toEqual([HEX, TALLY, AVAIL])
    expect(keptPeople([HEX, AVAIL], [TALLY, RANGER])).toEqual([HEX, AVAIL, TALLY, RANGER])
  })
})
