/* WHAT A PUBLISHED DAY PRINTS, OPENED INTO ITS PARTS ([DRAFT-COUNT-HANDOVER] step 2b; his D4205, D4208; design v6 §4.3): how a
   warning kept with the issue is known again. On two sides made by hand; through the app: ui/pendprint.test.tsx. */
import { describe, expect, it } from 'vitest'
import { faceParts, type FaceSides, type KeptWarning } from './faceparts'

const warn = (over: any = {}): any => ({ sev: 'hard', code: 'DOUBLE_BOOK', who: ['bane'], di: 3, msg: 'Conflict: VL & RU', key: '3.0.0.0.p', items: ['w1', 'w2'], ...over })
const side = (...list: any[]): KeptWarning[] => list.map(w => ({ warn: w, key: JSON.stringify(w) }))
const none: FaceSides = { di: 3, issued: { waves: [] }, live: { waves: [] }, was: [], now: [], pa: null, paNow: null, lead: null, leadNow: null }
/* how each stands, and the words it is said in */
const said = (was: any[], now: any[]) => faceParts({ ...none, was: side(...was), now: side(...now) }).map(p => p.kind === 'kept' ? [p.how, p.warn.msg] : [])

describe('kept warnings, matched one for one (his D4205: appearing, disappearing, reworded)', () => {
  it('the same on both days, in any order, is nothing', () => {
    expect(said([warn(), warn({ msg: 'Other' })], [warn({ msg: 'Other' }), warn()])).toEqual([])
  })
  it('two worded alike are two: one goes, and the one that went is said', () => {
    expect(said([warn(), warn({ items: ['w1', 'w3'] })], [warn()])).toEqual([['cleared', 'Conflict: VL & RU']])
    expect(said([warn(), warn({ items: ['w1', 'w3'] })], [])).toHaveLength(2)
    expect(said([warn(), warn()], [warn()]), 'alike to the last letter').toHaveLength(1)
  })
  it('reworded on the same people and items is one, "changed", in today\'s words; beside an untouched twin still one', () => {
    expect(said([warn()], [warn({ msg: 'Conflict: VL & RU, 20 min' })])).toEqual([['changed', 'Conflict: VL & RU, 20 min']])
    const twin = warn({ items: ['w1', 'w3'] })
    expect(said([twin, warn()], [warn({ msg: 'Reworded' }), twin])).toEqual([['changed', 'Reworded']])
  })
  it('the order its people or its two items stand in is no part of which warning it is', () => {
    expect(said([warn({ who: ['bane', 'pike'] })], [warn({ who: ['pike', 'bane'], items: ['w2', 'w1'], msg: 'Reworded' })])).toEqual([['changed', 'Reworded']])
  })
  it('another rule, other people or other items are another warning: one cleared, one appeared', () => {
    for (const over of [{ code: 'OTHER' }, { who: ['pike'] }, { items: ['w1', 'w3'] }, { items: undefined, sansDomain: 'oft' }, { items: undefined, wave: 'w9' }]) {
      expect(said([warn({ items: undefined, ...(over.items && { items: ['w1', 'w2'] }) })], [warn({ items: undefined, msg: 'New', ...over })]).map(x => x[0]).sort(), JSON.stringify(over)).toEqual(['appeared', 'cleared'])
    }
  })
  it('the same warning on the same row, one of its people gone from it or come to it, is one, changed (his D4205, 8: never two for removal and addition)', () => {
    const three = warn({ who: ['bane', 'pike', 'split'], items: undefined, msg: 'All three' })
    for (const who of [['bane', 'pike'], ['split'], ['bane', 'split', 'yeti'], ['bane', 'pike', 'split', 'yeti']]) expect(said([three], [{ ...three, who, msg: 'Now' }]), String(who)).toEqual([['changed', 'Now']])
    /* nobody the same, or another row: another warning */
    expect(said([three], [{ ...three, who: ['yeti'], msg: 'Now' }])).toEqual([['appeared', 'Now'], ['cleared', 'All three']])
    expect(said([three], [{ ...three, who: ['bane'], key: '3.0.1.cs', msg: 'Now' }])).toEqual([['appeared', 'Now'], ['cleared', 'All three']])
    /* one on the very same people is that warning, before one that shares a person with it */
    expect(said([three], [{ ...three, who: ['bane'], msg: 'Bane' }, { ...three, msg: 'Reworded' }])).toEqual([['appeared', 'Bane'], ['changed', 'Reworded']])
  })
  it('said in the order today\'s list has them, then those that went', () => {
    const [gone, here, came] = [warn({ code: 'A', msg: 'Gone' }), warn({ code: 'B', msg: 'Here' }), warn({ code: 'C', msg: 'Came' })]
    expect(said([gone, here], [came, { ...here, msg: 'Here, reworded' }])).toEqual([['appeared', 'Came'], ['changed', 'Here, reworded'], ['cleared', 'Gone']])
  })
  it('only its grade changed: one, changed', () => {
    expect(said([warn()], [warn({ sev: 'adv' })])).toEqual([['changed', 'Conflict: VL & RU']])
  })
  it('of two on the same people, one reworded and one gone: the one that went is named by the row it stood on', () => {
    const [a, b] = [warn({ items: undefined, key: 's:3.oft.0', msg: 'EP-1' }), warn({ items: undefined, key: 's:3.oft.1', msg: 'EP-2' })]
    expect(said([a, b], [{ ...b, msg: 'EP-2 late' }])).toEqual([['changed', 'EP-2 late'], ['cleared', 'EP-1']])
  })
})

describe('people', () => {
  const R = { q: 'C', seat: 'FCP', pers: false, san: false, sxo: false, archived: false }
  const parts = (pa: any, paNow: any) => faceParts({ ...none, pa, paNow })
  it('one part a person, whatever of his marks changed, "posted out" first', () => {
    expect(parts({ bane: R, pike: R }, { bane: { ...R, q: 'B', archived: true }, pike: R })).toEqual([
      { kind: 'person', id: 'bane', marks: [{ mark: 'archived', from: false, to: true }, { mark: 'q', from: 'C', to: 'B' }] }])
  })
  it('one kept with no "posted out" (a crowd\'s) is not compared on it; one gone from the roster outright is said', () => {
    const { archived: _archived, ...crowd } = R
    expect(parts({ bane: crowd }, { bane: crowd })).toEqual([])
    expect(parts({ bane: R }, { bane: null })).toEqual([{ kind: 'person', id: 'bane', marks: null }])
  })
})
