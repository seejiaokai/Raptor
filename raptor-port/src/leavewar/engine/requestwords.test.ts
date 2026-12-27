import { describe, expect, it } from 'vitest'
import { MAX_CARRIED_REMARK, MAX_REQ_DOCS, readRec, requestWords, tooManyFiles } from './warrecs'

/* A REQUEST'S OWN WORDS AND PAPERS (owner D1210, D1226, D1150; M3 7.1): remarks, the till tick, documents — read back
   from storage, capped, junk dropped, and an older saved shape (its remark in `carried`) still loads (D401). */

const base = { id: 'r1', kind: 'request', code: 'LL', state: 'pending' }

describe('a request’s words and papers, stored', () => {
  it('round-trips remarks, the till tick and the documents', () => {
    const r = readRec({ ...base, remarks: 'awaiting approval', till: false, docIds: ['d1', 'd2'] })
    expect(r).toMatchObject({ remarks: 'awaiting approval', till: false, docIds: ['d1', 'd2'] })
  })

  it('caps the remark, keeps every file and drops junk (D4338)', () => {
    const many = Array.from({ length: 40 }, (_, i) => `d${i}`)
    const r = readRec({ ...base, remarks: 'x'.repeat(500), till: 'no', docIds: ['a', 3, '', 'a', 'y'.repeat(200), ...many] }) as any
    expect(r.remarks.length).toBe(MAX_CARRIED_REMARK)
    expect(r.till).toBeUndefined()
    expect(r.docIds[0]).toBe('a')
    // D4303: this expected the first 20 of the 41. D4338: no file already attached is dropped.
    expect(r.docIds).toEqual(['a', ...many])
    expect(new Set(r.docIds).size).toBe(r.docIds.length)
    expect(r.docIds.some((d: string) => d.length > 120)).toBe(false)
  })

  it('D4338 a saved bid or notice holding 25 files reads back all 25', () => {
    const docIds = Array.from({ length: 25 }, (_, i) => `d${i}`)
    expect(readRec({ ...base, docIds })).toMatchObject({ docIds })
    expect(readRec({ id: 'n1', kind: 'notice', code: 'LL', was: 'pending', byType: 'OL', byWho: 'Ranger', seq: 1, at: '2026-07-15', docIds })).toMatchObject({ docIds })
  })

  it('D4338 only a file it does not hold makes it too many', () => {
    const ids = (n: number) => Array.from({ length: n }, (_, i) => `d${i}`)
    expect(MAX_REQ_DOCS).toBe(20)
    expect(tooManyFiles(ids(19), ids(20))).toBe(0)
    expect(tooManyFiles(ids(20), ids(21))).toBe(21)
    expect(tooManyFiles([], [...ids(21), 'd0'])).toBe(21)
    expect(tooManyFiles(ids(25), ids(25))).toBe(0)
    expect(tooManyFiles(ids(25), ids(22))).toBe(0)
    expect(tooManyFiles(ids(25), [...ids(22), 'late'])).toBe(23)
    expect(tooManyFiles(ids(20), [...ids(19), 'late'])).toBe(0)
  })

  it('an older saved request’s carried remark loads as its remarks; the moved marks stay carried', () => {
    const r = readRec({ ...base, carried: { remarks: 'old words', lwMoved: { '2026-02-11': '2026-02-10' } } }) as any
    expect(r.remarks).toBe('old words')
    expect(r.carried).toEqual({ lwMoved: { '2026-02-11': '2026-02-10' } })
  })

  it('a request with none of them stores none', () => {
    const r = readRec({ ...base }) as any
    expect(r.remarks).toBeUndefined()
    expect(r.till).toBeUndefined()
    expect(r.docIds).toBeUndefined()
  })

  it('requestWords copies only what is there', () => {
    expect(requestWords({})).toEqual({})
    expect(requestWords({ remarks: 'a', till: true, docIds: ['d'] })).toEqual({ remarks: 'a', till: true, docIds: ['d'] })
    expect(requestWords({ till: false })).toEqual({ till: false })
  })
})
