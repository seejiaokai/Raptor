/* THE ACTS THAT BUILT THE LIVE DAY, WHERE THE DAY HAS SEVERAL PLANS (engine/waiting.ts lineOf, actsOf; D99, D4597, D4721). The decision by
   itself, on lines made by hand: a step that parks a plan says where that plan's stretch began, a step that puts one in says which
   parking it took up, and the reader follows those back. No plan has an id here, because the reader never sees one. */
import { describe, expect, it } from 'vitest'
import { actsOf, lineOf, type DayDid, type Told } from './waiting'

const ISO = '2026-07-13'
type Line = Told & { off?: boolean }
const line = (lineId: string, did?: DayDid, off = false): Line => ({ lineId, ...(did && { did: { [ISO]: did } }), off })
const edit = (id: string, key = id): Line => line(id, { at: { ['b|' + key + '|0']: ['', id] } })
const active = (r: Line) => !r.off
const built = (rows: Line[], wall = 0) => lineOf(rows, ISO, active, wall).at.map(i => rows[i]!.lineId)
const acts = (rows: Line[], out = -1, wall = 0) => actsOf(rows, ISO, lineOf(rows, ISO, active, wall), out).map(a => [a.by.lineId, Object.keys(a.did.at ?? {})[0]])

describe('with no plan put in', () => {
  it('every line that tells of the day, in the order kept; a line taken back, or of another day, is not one', () => {
    const other: Line = { lineId: 'x', did: { '2026-07-14': { at: { k: ['', '1'] } } } }
    expect(built([edit('a'), other, edit('b', 'b'), { ...edit('c'), off: true }, line('plain')])).toEqual(['a', 'b'])
  })
})

describe('a plan looked at and come back to', () => {
  /* Plan B is the live day: a, b done on it. A look at Plan A (S1 parks B under tB, puts A in), c done on A, and back (S2 parks A, puts B in) */
  const look = (): Line[] => [edit('a'), edit('b'), line('S1', { put: { of: '' }, park: { tB: '' } }), edit('c'),
    line('S2', { put: { of: 'tB' }, park: { tA: 'S1' } })]
  it('the acts are those done on that plan, then the putting-in: nothing done on the other', () => {
    expect(built(look())).toEqual(['a', 'b', 'S2']); expect(acts(look())).toEqual([['a', 'b|a|0'], ['b', 'b|b|0']])
  })
  it('and on the other plan, come back to in its turn: its own, and nothing of the first', () => {
    expect(built([...look(), edit('d'), line('S3', { put: { of: 'tA' }, park: { tB2: 'S2' } })])).toEqual(['S1', 'c', 'S3'])
  })
  it('however often: every stretch the plan was the live day, oldest first', () => {
    const rows = [...look(), edit('d'), line('S3', { put: { of: 'tA' }, park: { tB2: 'S2' } }), edit('e'), line('S4', { put: { of: 'tB2' }, park: { tA2: 'S3' } }), edit('f')]
    expect(built(rows)).toEqual(['a', 'b', 'S2', 'd', 'S4', 'f'])
  })
  it('what the plan brought is the first of the acts and is the newest putting-in\'s; each putting-in gives what it altered itself', () => {
    const rows = [edit('a'), line('S1', { put: { of: '', base: { at: { base: ['', 'x'] } } }, at: { fix: ['1', ''] } }), edit('b'), line('S2', { put: { of: '' }, park: { t1: 'S1' } }),
      line('S3', { put: { of: 't1', base: { at: { base: ['', 'x'] } } }, park: { t2: 'S2' } })]
    const got = actsOf(rows, ISO, lineOf(rows, ISO, active), -1)
    expect(got.map(a => [a.by.lineId, Object.keys(a.did.at!)[0]])).toEqual([['S3', 'base'], ['S1', 'fix'], ['b', 'b|b|0']])
  })
})

describe('a copy', () => {
  it('parks and puts nothing in: the acts are the very same before it and after it, with or without a look before', () => {
    const before: Line[] = [edit('a'), line('S1', { put: { of: '' }, park: { tB: '' } }), line('S2', { put: { of: 'tB' }, park: { tA: 'S1' } }), edit('b')]
    const copy = line('C', { park: { tB2: 'S2' } })
    expect(acts([...before, copy])).toEqual(acts(before)); expect(acts([...before, copy, line('C2', { park: { tC: 'S2' } })])).toEqual(acts(before))
    expect(acts([edit('a'), line('C', { park: { t: '' } })])).toEqual([['a', 'b|a|0']])
  })
  it('the copy and its original share what was done up to the copy, and nothing after', () => {
    /* a on the day; a copy (C parks the original under tO); b on the copy; back to the original (S1), c on it; to the copy again (S2) */
    const rows = [edit('a'), line('C', { park: { tO: '' } }), edit('b'), line('S1', { put: { of: 'tO' }, park: { tC: '' } }), edit('c'), line('S2', { put: { of: 'tC' }, park: { tO2: 'S1' } })]
    expect(built(rows.slice(0, 5))).toEqual(['a', 'S1', 'c']); expect(built(rows)).toEqual(['a', 'C', 'b', 'S2'])
  })
})

describe('where a link is missing, nothing is taken from another plan', () => {
  const rows = (): Line[] => [edit('a'), line('S1', { put: { of: '' }, park: { tB: '' } }), edit('c'), line('S2', { put: { of: 'tB' }, park: { tA: 'S1' } }), edit('d')]
  it('the parking\'s line gone: only the putting-in and what was done since', () => {
    const r = rows(); r[1] = line('S1'); expect(built(r)).toEqual(['S2', 'd'])
  })
  it('the putting-in a stretch began with, kept but taken back: the stretch is not taken, for where it began is not known', () => {
    const r = rows(); r.push(line('S3', { put: { of: 'tA' }, park: { tB2: 'S2' } })); expect(built(r)).toEqual(['S1', 'c', 'S3'])
    r[1]!.off = true; expect(built(r)).toEqual(['S3'])
  })
  it('the putting-in a stretch began with, gone with all that was older (the history\'s limit): the stretch is what is left up to its parking', () => {
    const r = rows(); r.push(line('S3', { put: { of: 'tA' }, park: { tB2: 'S2' } })); expect(built(r.slice(2))).toEqual(['c', 'S3'])
  })
  it('a putting-in that names no parking: the same', () => {
    const r = rows(); r[3] = line('S2', { put: { of: '' } }); expect(built(r)).toEqual(['S2', 'd'])
  })
  it('a putting-in taken back by Undo is not there: the one before it stands', () => {
    const r = rows(); r[3]!.off = true; r[4]!.off = true; expect(built(r)).toEqual(['S1', 'c'])
  })
  it('a hole in the history: with no putting-in past it, only what was done past it', () => {
    expect(built([edit('a'), edit('b'), edit('c')], 2)).toEqual(['c']); expect(built(rows(), 4)).toEqual(['d'])
  })
  it('a stretch that a putting-in opens and a parking closes is its plan\'s whatever stands before the hole', () => {
    const r = [edit('a'), line('S1', { put: { of: '' }, park: { tB: '' } }), edit('c'), line('S2', { put: { of: 'tB' }, park: { tA: 'S1' } }), edit('d'), line('S3', { put: { of: 'tA' }, park: { tB2: 'S2' } })]
    expect(built(r, 5)).toEqual(['S1', 'c', 'S3'])
  })
  it('a line from before the day went out tells of nothing that waits, and what a putting-in before it brought is not named', () => {
    const r: Line[] = [edit('a'), line('S1', { put: { of: '', base: { at: { base: ['', 'x'] } } } }), edit('b'), line('out'), edit('c')]
    expect(acts(r, 3)).toEqual([['c', 'b|c|0']]); expect(acts(r, -1)).toEqual([['S1', 'base'], ['b', 'b|b|0'], ['c', 'b|c|0']])
  })
})
