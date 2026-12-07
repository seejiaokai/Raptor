/* WHO THE POWER APPS PLAYER SAYS IS SIGNED IN, MATCHED WITHOUT THE BUNDLE STATING ANY ID ([M365-HOSTING-TRIAL], the
   plan's T2; his D3365 — his test admin account opens as Saber, his test member account as Ranger, anyone else is
   turned away; the design: docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md §2).

   The build reads the test tenant's id and the two accounts' object ids from the private file (`.env.powerapps.local`,
   ignored by git) and writes only two one-way digests into the bundle; the running app digests the pair the player
   hands it and compares. This module is pure — no React, no store, no browser beyond `crypto.subtle` — and the ONE
   place the canonical string is made, used by the build (node:crypto) and by the app (the browser's digest) alike.

   WHAT THIS PROTECTS, AND WHAT IT DOES NOT (the design §2, to be said in these words):
   - It protects two things only: the public bundle does not state the test tenant's id or the two accounts' ids; and a
     person who opens the trial app with any other Microsoft account is shown a page, not the demo.
   - It is a trial convenience, not security. The answer comes from the surrounding page with no proof of who sent it;
     the ids are not secrets (anyone in the tenant can read an object id); and the whole app runs in the browser, where
     a person with the developer tools can make himself anyone. What stands behind the page is made-up demo data that
     lives in that one browser — someone who gets past it reaches a fresh copy of the demo on his own machine and
     nothing of anyone else's.
   - At the database step none of this is the lock: identity comes from the data service's own token and the
     database's roles.

   No salt that is secret, on purpose: the bundle is public, so anything in it is public. The fixed prefix only keeps
   these digests from matching some other table of hashed ids; what makes a digest one-way in practice is the object id
   itself, a random id far too large to guess. The tenant id is not secret — the digest only stops the bundle stating it.

   Only the pair is ever used: a name or an address the player also sends is never read here, nor anywhere else. */

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/* one id: trimmed, lower-cased, any surrounding braces removed; a plain GUID or nothing */
function cleanId(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().toLowerCase().replace(/^\{(.*)\}$/, '$1').trim()
  return GUID.test(s) ? s : null
}

/** The one canonical string for a (tenant, object) pair, or null when either is not a GUID. */
export function identityKey(tenantId: unknown, objectId: unknown): string | null {
  const t = cleanId(tenantId), o = cleanId(objectId)
  if (!t || !o) return null
  return `talon-hosting-trial/v1|${t}|${o}`
}

/** SHA-256 of the text, lower-case hex — by the browser's own digest. Throws where the browser has none. */
export async function digestHex(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new Error('no crypto.subtle')
  const buf = await subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export interface TrialDigests { admin: string; member: string }

/* the build's constant `__TALON_PA_TRIAL__` (vite-plugin.ts powerAppsPage's `define`; declared in vite-env.d.ts), read
   behind the mode test so the normal build never reaches it; a seam lets the tests hand their own */
let digestsSeam: (() => TrialDigests) | null = null
/** replace the built-in digests (tests); null puts the build's back */
export function setTrialDigestsSeam(fn: (() => TrialDigests) | null): void { digestsSeam = fn }

/** The two digests the build wrote in — two empty strings when it had no private file, so nobody matches. */
export function trialDigests(): TrialDigests {
  if (digestsSeam) return digestsSeam()
  if (import.meta.env.MODE === 'powerapps' && typeof __TALON_PA_TRIAL__ !== 'undefined' && __TALON_PA_TRIAL__) return __TALON_PA_TRIAL__
  return { admin: '', member: '' }
}

/** Which of the two test accounts a digest is, or null. An empty digest matches nobody. */
export function matchTrial(hex: string): 'admin' | 'member' | null {
  if (!hex) return null
  const d = trialDigests()
  if (d.admin && hex === d.admin) return 'admin'
  if (d.member && hex === d.member) return 'member'
  return null
}
