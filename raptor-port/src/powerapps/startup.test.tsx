// @vitest-environment jsdom
/* THE POWER APPS BUILD'S START-UP WHEN MICROSOFT'S LIBRARY DOES NOT DOWNLOAD ([M365-HOSTING-TRIAL], the plan's T2;
   Astra's read of T2, 9 Dec 26, finding 4). The app's real start-up (main.tsx) runs here in the Power Apps mode with
   the library's loader failing: the "Microsoft hasn't answered yet" page must come up with its Retry, and no failed
   promise may be left with nobody to catch it — start-up once fetched the library a second time, on its own, and that
   one's failure was caught by nothing. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'

vi.mock('./sdk', () => ({ loadPowerAppsApp: () => Promise.reject(new Error('the library did not download')) }))

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = false
const uncaught: unknown[] = []
const onUncaught = (e: unknown) => { uncaught.push(e) }

beforeEach(() => {
  uncaught.length = 0
  process.on('unhandledRejection', onUncaught)
  vi.stubEnv('MODE', 'powerapps')
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => {
  process.off('unhandledRejection', onUncaught)
  vi.unstubAllEnvs()
  document.body.innerHTML = ''
})

describe('start-up with Microsoft’s library failing to download', () => {
  it('shows the Retry page, and leaves no failed promise uncaught', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await import('../main')
    await vi.waitFor(() => { expect(document.querySelector('#paRetry')).not.toBeNull() }, { timeout: 15_000 })
    expect(document.querySelector('#paCard h2')?.textContent).toBe('Microsoft hasn’t answered yet')
    expect(document.querySelector('.bootfail'), 'not the start-up failure page').toBeNull()
    /* Node reports an uncaught failed promise a turn of its loop after it fails */
    await new Promise(res => setTimeout(res, 50))
    expect(uncaught.map(e => String((e as any)?.message ?? e))).toEqual([])
    warn.mockRestore()
  }, 30_000)

  it('start-up fetches the library through the sign-in’s one ask only: main.tsx never calls the loader itself', () => {
    const src = readFileSync('src/main.tsx', 'utf8')                  // vitest runs from raptor-port/
    expect(src).not.toMatch(/loadPowerAppsApp/)
  })
})
