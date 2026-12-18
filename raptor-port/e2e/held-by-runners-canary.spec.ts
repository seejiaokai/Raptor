import { test } from '@playwright/test'

/* THE RUNNER GUARD'S CANARY for the browser runner ([HELD-BY-RUNNERS], his D3392; scripts/held-by-runners.mjs) — the
   same as src/testing/held-by-runners-canary.test.ts for Vitest: switched off on purpose, it must be found in
   Playwright's report and read as skipped on every GitHub run, or the guard turns red. It opens no page. Never un-skip
   it, never rename it: the guard names this exact title. */
test.skip('held-by-runners canary — switched off on purpose; the runner guard must read it as skipped', async () => {})
