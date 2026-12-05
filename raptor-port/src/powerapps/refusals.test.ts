/* THE POWER APPS BUILD'S TALLY OF WHAT THE PLAYER REFUSES ([M365-HOSTING-TRIAL], the plan's T3). Counted by rule and kind
   of address, never the address itself.
   @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installRefusalCount, refusalKind } from './refusals'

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
})
