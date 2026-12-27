/* THE WINDOW'S PARTS ARE ONE TABLE (23 Dec 26 — ui/inputparts.ts). This file fails by itself when somebody adds a part to the
   window's draft and forgets the table: three hand lists used to be kept in step by a comment, and the till-date tick was
   missing from one of them for four rounds of fixes. */
import { describe, expect, it } from 'vitest'
import { INPUT_TYPES } from '../engine/inputs'
import { draftOf } from './inputedit'
import { PARTS, changedParts, partDrawn, partUnmoved, settleParts } from './inputparts'

const rec = (type: string) => ({ person: 'rocky', type, date: 'Jul 18', endDate: 'Jul 20', yr: 2026, allday: true, remarks: 'x', title: 'Trip', to: 'Home', sans: { f: true }, till: false })

describe('the one table of the window’s parts', () => {
  it('every key of an input’s draft belongs to exactly one part', () => {
    const owned = PARTS.flatMap(p => [...p.keys])
    expect(new Set(owned).size, 'no key in two parts').toBe(owned.length)
    for (const t of INPUT_TYPES) expect(Object.keys(draftOf(rec(t))).filter(k => !owned.includes(k)), `${t}: a key of the draft no part owns`).toEqual([])
  })
  it('every part has its two words, and a rule for its box is one some kinds pass and others do not', () => {
    for (const p of PARTS) expect([p.k, !!p.box, p.k === 'person' || !!p.note]).toEqual([p.k, true, true])
    for (const p of PARTS.filter(x => x.drawn)) {
      const seen = new Set(INPUT_TYPES.map((t: string) => partDrawn(p.k, 'i', draftOf(rec(t)), ['rocky'])))
      expect([p.k, seen.size], `${p.k}: a rule that never changes its answer`).toEqual([p.k, 2])
    }
  })
  it('a part with no box is the record’s: what stood in it goes when its box does, for every pair of kinds', () => {
    for (const from of INPUT_TYPES) for (const to of INPUT_TYPES) {
      const saved = draftOf(rec(from))
      /* his hand in every part, then the kind changed */
      const his = { ...saved, title: 'Mine', to: 'Away', goes: 'u', sans: { o: true }, allday: false, sTime: '07:00', eTime: '08:00', till: !saved.till, type: to }
      const { draft, gone } = settleParts('i', { ...his, type: from }, ['rocky'], his, ['rocky'], saved)
      for (const p of gone) for (const k of p.keys) expect(JSON.stringify((draft as any)[k] ?? null), `${from} → ${to}: ${p.k}.${k}`).toBe(JSON.stringify((saved as any)[k] ?? null))
      /* …so nothing he cannot see counts as a change of his */
      expect(changedParts(draft, saved).filter(k => !partDrawn(k, 'i', draft, ['rocky'])), `${from} → ${to}`).toEqual([])
    }
  })
  it('what Save would write is what is compared, never the boxes', () => {
    const d = draftOf(rec('Duty'))
    expect(changedParts({ ...d, sTime: '08:00' }, d), 'a time under "all day"').toEqual([])
    expect(changedParts({ ...d, title: '  Trip ' }, d), 'spaces round a title').toEqual([])
    expect(changedParts({ ...d, title: 'Duty' }, { ...d, title: '' }), 'the kind’s own name is no title').toEqual([])
    expect(changedParts({ ...d, end: d.start }, { ...d, end: '' }), 'an end on its start is one day').toEqual([])
    expect(changedParts({ ...d, goes: 'u' }, d), 'a place picked, on a kind that has no "Goes to"').toEqual([])
    expect(changedParts({ ...d, allday: false, sTime: '08:00', eTime: '09:00' }, d)).toEqual(['hours'])
  })
  /* (23 Dec 26, the fifth read: a course's place changed behind its window was "no change", and an Other made of it was filed by the old one) */
  it('a window following its record sees where the input stands change, whatever its kind; what HE changed is still what Save would write', () => {
    for (const t of INPUT_TYPES) {
      const was = draftOf({ ...rec(t), acc: 'r' }), now = draftOf({ ...rec(t), acc: 'u' })
      expect(PARTS.filter(p => !partUnmoved(p, now, was)).map(p => p.k), t).toEqual(['goes'])
      expect(changedParts(now, was), t).toEqual(t === 'Other' ? ['goes'] : [])
      expect(PARTS.filter(p => !partUnmoved(p, now, { ...now, sTime: '08:00' })).map(p => p.k), `${t}: a time under "all day"`).toEqual([])
    }
  })
  it('a part the draft does not state changes nothing; the till-date tick states "as its dates say" by its key alone', () => {
    const d: any = draftOf(rec('Duty'))
    expect(d.till, 'premise: saved unticked').toBe(false)
    for (const p of PARTS) {
      const silent = Object.fromEntries(Object.entries(d).filter(([k]) => !p.keys.includes(k)))
      expect(changedParts(silent, d).filter(k => k === p.k), `${p.k} left out`).toEqual([])
    }
    expect(changedParts({ ...d, title: undefined }, d)).toEqual([])
    expect(changedParts({ ...d, till: undefined }, d)).toEqual(['till'])
  })
})
