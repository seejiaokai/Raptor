// @vitest-environment jsdom
/* THE POWER APPS BUILD'S START-UP WHEN MICROSOFT'S LIBRARY DOES NOT DOWNLOAD ([M365-HOSTING-TRIAL], the plan's T2;
   Astra's read of T2, 9 Dec 26, finding 4; the round-2 reads, 10 Dec 26). The app's real start-up (main.tsx) runs here
   in the Power Apps mode with the library's loader failing: the library is asked for exactly once, the "Microsoft hasn't
   answered yet" page comes up with its Retry BECAUSE that one ask failed — the ten-second clock is held still here, so
   it cannot be what brought the page — and no failed promise is left with nobody to catch it (start-up once fetched
   the library a second time, on its own, and that one's failure was caught by nothing). Then the page's Retry: a browser
   keeps a failed file failed for the life of the page, so it reloads the page and never asks for the library again
   here — and never over a save still waiting. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const lib = vi.hoisted(() => ({ loads: 0 }))
vi.mock('./sdk', () => ({ loadPowerAppsApp: () => { lib.loads++; return Promise.reject(new Error('the library did not download')) } }))

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = false
const uncaught: unknown[] = []
const onUncaught = (e: unknown) => { uncaught.push(e) }
/* the sign-in's clock (signin.ts PA_ANSWER_MAX_MS — held equal below): armed, counted, never run */
const CLOCK_MS = 10_000
let clocksArmed = 0

beforeEach(() => {
  uncaught.length = 0
  lib.loads = 0
  clocksArmed = 0
  process.on('unhandledRejection', onUncaught)
  vi.stubEnv('MODE', 'powerapps')
  const realSetTimeout = globalThis.setTimeout
  vi.stubGlobal('setTimeout', ((fn: any, ms?: number, ...rest: any[]) => {
    if (ms === CLOCK_MS) { clocksArmed++; return 0 }
    return realSetTimeout(fn, ms, ...rest)
  }) as typeof setTimeout)
  document.body.innerHTML = '<div id="root"></div>'
})
afterEach(() => {
  process.off('unhandledRejection', onUncaught)
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('start-up with Microsoft’s library failing to download', () => {
  it('asks for the library once; its failure alone brings the Retry page; nothing is left uncaught; Retry reloads the page and never asks for the library again', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await import('../main')
    const signin = await import('./signin')
    const { watchSaves } = await import('../storage/savewait')
    expect(signin.PA_ANSWER_MAX_MS, 'the clock this test holds still is the sign-in’s').toBe(CLOCK_MS)
    await vi.waitFor(() => { expect(document.querySelector('#paRetry')).not.toBeNull() }, { timeout: 20_000 })
    expect(lib.loads, 'the library is asked for exactly once').toBe(1)
    expect(clocksArmed, 'the clock was armed, and never ran: the failed download brought the page').toBe(1)
    expect(document.querySelector('#paCard h2')?.textContent).toBe('Microsoft hasn’t answered yet')
    expect(document.querySelector('.bootfail'), 'not the start-up failure page').toBeNull()
    /* Node reports an uncaught failed promise a turn of its loop after it fails */
    await new Promise(res => setTimeout(res, 50))
    expect(uncaught.map(e => String((e as any)?.message ?? e))).toEqual([])

    /* THE RETRY AFTER A FAILED DOWNLOAD (the round-2 Opus read, finding 1) */
    let reloads = 0
    signin.setPaReloadSeam(() => { reloads++ })
    const retry = document.querySelector('#paRetry') as HTMLButtonElement
    const real = { status: 'saved' }
    try {
      /* never over a save still waiting */
      watchSaves({ status: 'failed' } as any)
      retry.click()
      expect([reloads, lib.loads]).toEqual([0, 1])
      /* that press reads as tried (D1636; the round-3 Opus read, finding 2): the button held for one round of the claw,
         then back — still reading "Retry", never "Asking Microsoft…" (his D3456) */
      await vi.waitFor(() => { expect([retry.disabled, retry.textContent]).toEqual([true, 'Retry']) })
      await vi.waitFor(() => { expect([retry.disabled, retry.textContent]).toEqual([false, 'Retry']) }, { timeout: 5_000 })
      expect([reloads, lib.loads]).toEqual([0, 1])
      watchSaves(real as any)
      retry.click()
      expect(reloads, 'a fresh page').toBe(1)
      expect(lib.loads, 'no second ask for the library on the same page').toBe(1)
      expect(signin.paState(), 'the page stays as it is until the fresh one replaces it').toBe('noanswer')
      expect(clocksArmed, 'no new wait started here').toBe(1)
    } finally { signin.setPaReloadSeam(null) }
    warn.mockRestore()
  }, 40_000)

  it('start-up fetches the library through the sign-in’s one ask only: main.tsx never calls the loader itself', () => {
    /* found from this file, wherever the tests are run from (the round-2 Opus read, finding 3) */
    const src = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../main.tsx'), 'utf8')
    expect(src).not.toMatch(/loadPowerAppsApp/)
  })
})
