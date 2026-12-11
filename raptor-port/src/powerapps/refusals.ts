/* THE SWEEP FOR ANYTHING ELSE THE PLAYER REFUSES ([M365-HOSTING-TRIAL], the plan's T3, its last line). The Power Apps
   player's content rules may refuse more than the four things the trial fixed (Retry's fetch, the inline phone-size
   script, the Tracker's pickers, the viewer's blob: address). In the Power Apps build alone the browser's own report of
   each refusal is counted here, by the rule that refused it and the kind of address — never the address itself, which
   could name a document — so the trial walk reads one tally on every page: `window.talonRefusals`, and one console line
   the first time each kind is seen. Nothing on screen; no other build runs it (main.tsx calls it behind the build's
   fixed mode). */

export type RefusalTally = Record<string, number>

/** What a refusal is counted under: the rule ("img-src") and the address's kind ("data", "blob", "inline", "self"). */
export function refusalKind(directive: string, blockedURI: string): string {
  const u = blockedURI || ''
  /* browsers report some kinds as a bare word ("inline", "eval", and "data" / "blob" for those addresses) */
  const kind = /^(inline|eval|data|blob|filesystem)$/i.test(u) ? u.toLowerCase()
    : /^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:/i.test(u) ? u.slice(0, u.indexOf(':')).toLowerCase()
      : (() => { try { return new URL(u).origin === location.origin ? 'self' : 'other site' } catch { return u ? 'other' : 'none' } })()
  return `${directive || 'unknown'} · ${kind}`
}

/** Count every refusal on this page from now on; the tally is `window.talonRefusals`. */
export function installRefusalCount(target: Document = document): RefusalTally {
  const tally: RefusalTally = {}
  const w = window as unknown as { talonRefusals: RefusalTally; talonRefusalsEarly?: RefusalTally | null }
  w.talonRefusals = tally
  /* what was refused before this listener existed — the page's head, its icon, a preloaded file — is counted by the
     page's first script (vite-plugin.ts EARLY_REFUSALS), by the same rule-and-kind names, and folded in here; that
     count then stops for good (Fable's walk design and Astra's read, 9 Dec 26) */
  const early = w.talonRefusalsEarly
  if (early && typeof early === 'object') {
    for (const [k, n] of Object.entries(early)) {
      if (typeof n !== 'number' || n < 1) continue
      tally[k] = (tally[k] || 0) + n
      /* its one console line, as for a kind first seen after start-up (a fresh Fable read, 9 Dec 26, F3) */
      console.warn(`[talon] the player refused: ${k}`)
    }
  }
  w.talonRefusalsEarly = null
  target.addEventListener('securitypolicyviolation', (ev: Event) => {
    const e = ev as SecurityPolicyViolationEvent
    const k = refusalKind(e.effectiveDirective || e.violatedDirective, e.blockedURI)
    tally[k] = (tally[k] || 0) + 1
    if (tally[k] === 1) console.warn(`[talon] the player refused: ${k}`)
  })
  return tally
}
