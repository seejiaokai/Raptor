/* THE POWER APPS BUILD'S TALLY OF WHAT THE PLAYER REFUSES ([M365-HOSTING-TRIAL], the plan's T3). Counted by rule and kind
   of address, never the address itself.
   @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { runInThisContext } from 'node:vm'
import { installRefusalCount, refusalKind } from './refusals'
import { EARLY_REFUSALS } from './vite-plugin'

const refuse = (target: Document, effectiveDirective: string, blockedURI: string) =>
  target.dispatchEvent(Object.assign(new Event('securitypolicyviolation'), { effectiveDirective, violatedDirective: effectiveDirective, blockedURI }))

afterEach(() => { vi.restoreAllMocks() })

describe('what the player refuses', () => {
  it('names the rule and the kind of address, never the address', () => {
    expect(refusalKind('img-src', 'blob:https://app.example/1234-abcd')).toBe('img-src · blob')
    expect(refusalKind('img-src', 'data')).toBe('img-src · data')
    expect(refusalKind('script-src-elem', 'inline')).toBe('script-src-elem · inline')
    expect(refusalKind('connect-src', `${location.origin}/page-files.json`)).toBe('connect-src · self')
    expect(refusalKind('frame-src', 'https://elsewhere.example/doc.pdf')).toBe('frame-src · other site')
    expect(refusalKind('', '')).toBe('unknown · none')
  })

  it('counts each kind on the page and says so once, the first time', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const doc = document.implementation.createHTMLDocument('t')
    const tally = installRefusalCount(doc)
    refuse(doc, 'img-src', 'blob:https://app.example/1')
    refuse(doc, 'img-src', 'blob:https://app.example/2')
    refuse(doc, 'connect-src', `${location.origin}/page-files.json`)
    expect(tally).toEqual({ 'img-src · blob': 2, 'connect-src · self': 1 })
    expect((window as unknown as { talonRefusals: unknown }).talonRefusals).toBe(tally)
    expect(warn).toHaveBeenCalledTimes(2)
    expect(String(warn.mock.calls[0][0])).not.toContain('app.example')
  })

  /* Fable's claim (the hosting trial's walk design, 9 Dec 26): a refusal before the app starts — of the page's head, its
     icon, a preloaded file — fired before the listener existed and was never counted. The page's first script now keeps
     them in `talonRefusalsEarly`; the count folds them in and stops that list growing. */
  it('counts what was refused before the app started', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const w = window as unknown as { talonRefusalsEarly: unknown }
    w.talonRefusalsEarly = { 'style-src-elem · inline': 2, 'img-src · data': 1 }
    const doc = document.implementation.createHTMLDocument('t')
    const tally = installRefusalCount(doc)
    expect(tally).toEqual({ 'style-src-elem · inline': 2, 'img-src · data': 1 })
    expect(w.talonRefusalsEarly, 'the early count stops counting once folded in').toBeNull()
    /* a fresh Fable read (9 Dec 26, F3): a kind first seen before start-up still gets its one console line */
    expect(warn.mock.calls.map(c => String(c[0])).sort()).toEqual([
      '[talon] the player refused: img-src · data', '[talon] the player refused: style-src-elem · inline'])
    refuse(doc, 'img-src', 'data')
    expect(tally['img-src · data']).toBe(2)
    expect(warn, 'no second line for a kind already said').toHaveBeenCalledTimes(2)
  })

  /* Astra's read (9 Dec 26, F2): if the app never starts, nothing folds the early list in — so the page's first script
     must keep no address at all, only the same counts by rule and kind, and must not grow with each refusal. Run here as
     the built page runs it (the build's own file, never anything a person typed). */
  it('the first script keeps counts by rule and kind, never an address, the same as the app', () => {
    const w = window as unknown as { talonRefusalsEarly: unknown }
    const before = Object.keys(document)
    runInThisContext(EARLY_REFUSALS.source)
    const seen: [string, string][] = [
      ['img-src', 'blob:https://app.example/secret-1'], ['img-src', 'blob:https://app.example/secret-2'],
      ['img-src', 'data'], ['script-src-elem', 'inline'], ['connect-src', `${location.origin}/page-files.json`],
      ['frame-src', 'https://elsewhere.example/medical.pdf'], ['', ''],
      /* more kinds (a fresh Fable read, 9 Dec 26, 4c): non-web schemes with an address, eval, a bare unknown word */
      ['connect-src', 'wss://socket.example/secret-3'], ['script-src', 'chrome-extension://abcdef/secret-4.js'],
      ['script-src', 'eval'], ['script-src', 'wasm-eval'],
    ]
    for (const [d, u] of seen) refuse(document, d, u)
    /* a browser that fills only the older name of the rule */
    document.dispatchEvent(Object.assign(new Event('securitypolicyviolation'), { effectiveDirective: '', violatedDirective: 'img-src', blockedURI: 'data' }))
    const want: Record<string, number> = {}
    for (const [d, u] of [...seen, ['img-src', 'data']]) { const k = refusalKind(d, u); want[k] = (want[k] || 0) + 1 }
    expect(w.talonRefusalsEarly).toEqual(want)
    expect(JSON.stringify(w.talonRefusalsEarly), 'no address kept').not.toMatch(/secret|medical|page-files|example/)
    expect(Object.keys(document)).toEqual(before)
    w.talonRefusalsEarly = null
  })
})
