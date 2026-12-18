import { it } from 'vitest'

/* THE RUNNER GUARD'S CANARY ([HELD-BY-RUNNERS], his D3392; scripts/held-by-runners.mjs). This one test is switched off
   on purpose and must stay so: on every GitHub run the guard must find it in Vitest's report AND read it as skipped. If
   a Vitest update changes how a skipped test is reported, the guard turns red here — before it could ever read a
   switched-off test that the register names as one that ran. Never un-skip it, never rename it: the guard names this
   exact title (CANARY in held-by-runners.mjs). */
it.skip('held-by-runners canary — switched off on purpose; the runner guard must read it as skipped', () => {})
