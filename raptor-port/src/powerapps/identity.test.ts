/* The identity match of the hosting trial's sign-in ([M365-HOSTING-TRIAL], the plan's T2; his D3365; the design §2,
   §6 (a)). Only made-up all-zero ids, as in .env.powerapps.example. */
import { createHash, webcrypto } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { digestHex, identityKey, matchTrial, setTrialDigestsSeam, trialDigests } from './identity'

const T = '00000000-0000-4000-8000-000000000001'
const ADMIN = '00000000-0000-4000-8000-000000000003'
const MEMBER = '00000000-0000-4000-8000-000000000004'
const nodeHex = (s: string) => createHash('sha256').update(s).digest('hex')

afterEach(() => { setTrialDigestsSeam(null); vi.unstubAllGlobals() })

describe('identityKey — the one canonical string', () => {
  it('is the fixed prefix, then the tenant, then the object id', () => {
    expect(identityKey(T, ADMIN)).toBe(`talon-hosting-trial/v1|${T}|${ADMIN}`)
  })
  it('the same pair in capitals, with spaces or in braces gives the same string (6 (a) 3)', () => {
    const k = identityKey(T, ADMIN)
    expect(identityKey(` ${T.toUpperCase()} `, `{${ADMIN.toUpperCase()}}`)).toBe(k)
    expect(identityKey(`{ ${T} }`, ADMIN)).toBe(k)
  })
  it('an id that is not a GUID gives nothing (6 (a) 3, 7)', () => {
    expect(identityKey('not-a-guid', ADMIN)).toBeNull()
    expect(identityKey(T, '')).toBeNull()
    expect(identityKey('', '')).toBeNull()
    expect(identityKey(undefined, undefined)).toBeNull()
    expect(identityKey(T, `${ADMIN}0`)).toBeNull()
  })
})

describe('the digest', () => {
  it("the browser's digest and the build's node:crypto give the same hex for the example ids (6 (a) 6)", async () => {
    vi.stubGlobal('crypto', webcrypto)
    for (const o of [ADMIN, MEMBER]) {
      const k = identityKey(T, o)!
      const hex = await digestHex(k)
      expect(hex).toMatch(/^[0-9a-f]{64}$/)
      expect(hex).toBe(nodeHex(k))
    }
  })
  it('throws where the browser has no digest', async () => {
    vi.stubGlobal('crypto', {})
    await expect(digestHex('x')).rejects.toThrow()
  })
})

describe('matchTrial', () => {
  const both = { admin: nodeHex(identityKey(T, ADMIN)!), member: nodeHex(identityKey(T, MEMBER)!) }
  it('names which of the two test accounts a digest is', () => {
    setTrialDigestsSeam(() => both)
    expect(matchTrial(both.admin)).toBe('admin')
    expect(matchTrial(both.member)).toBe('member')
    expect(matchTrial(nodeHex(identityKey(T, '00000000-0000-4000-8000-000000000009')!))).toBeNull()
  })
  it('with no digests built in, nobody matches — not even an empty digest (6 (a) 7)', () => {
    setTrialDigestsSeam(() => ({ admin: '', member: '' }))
    expect(matchTrial('')).toBeNull()
    expect(matchTrial(both.admin)).toBeNull()
  })
  it('outside the Power Apps build the built-in digests are empty', () => {
    expect(trialDigests()).toEqual({ admin: '', member: '' })
  })
})
